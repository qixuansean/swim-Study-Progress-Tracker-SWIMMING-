import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireSession, ok, fail, handleApiError } from "@/lib/api-helpers";
import { assertTeacherOwnsStudent } from "@/lib/permissions";
import { writeAudit } from "@/lib/audit";

const createLessonSchema = z.object({
  lessonDate: z.string(),
  startTime: z.string().optional().nullable(),
  endTime: z.string().optional().nullable(),
  content: z.string().min(1, "学习内容不能为空"),
  attendance: z.enum(["PRESENT", "ABSENT", "LEAVE"]).optional(),
  incidentNote: z.string().optional().nullable(),
  teacherComment: z.string().optional().nullable(),
  nextGoal: z.string().optional().nullable(),
  learningStatus: z.string().optional().nullable()
});

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await requireSession();
    const userId = (session.user as any).id;
    await assertTeacherOwnsStudent(userId, params.id);

    const lessons = await prisma.lessonRecord.findMany({
      where: { studentId: params.id },
      orderBy: { lessonDate: "desc" },
      include: { teacher: { select: { fullName: true } } }
    });

    return ok(lessons);
  } catch (e) {
    return handleApiError(e);
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await requireSession();
    const userId = (session.user as any).id;
    await assertTeacherOwnsStudent(userId, params.id);

    const body = await req.json();
    const parsed = createLessonSchema.safeParse(body);
    if (!parsed.success) return fail(parsed.error.errors[0]?.message || "输入无效", 400);

    const teacher = await prisma.teacher.findUnique({
      where: { userId },
      select: { id: true }
    });
    if (!teacher) return fail("老师档案不存在", 400);

    const d = parsed.data;
    const lesson = await prisma.lessonRecord.create({
      data: {
        studentId: params.id,
        teacherId: teacher.id,
        lessonDate: new Date(d.lessonDate),
        startTime: d.startTime || null,
        endTime: d.endTime || null,
        content: d.content,
        attendance: d.attendance || "PRESENT",
        incidentNote: d.incidentNote || null,
        teacherComment: d.teacherComment || null,
        nextGoal: d.nextGoal || null,
        learningStatus: d.learningStatus || null,
        createdBy: userId,
        updatedBy: userId
      }
    });

    await writeAudit({
      actorId: userId,
      action: "LESSON_EDIT",
      targetType: "LessonRecord",
      targetId: lesson.id,
      detail: { studentId: params.id, action: "CREATE" }
    });

    return ok(lesson, 201);
  } catch (e) {
    return handleApiError(e);
  }
}