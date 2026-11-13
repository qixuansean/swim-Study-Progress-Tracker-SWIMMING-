import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireSession, ok, fail, handleApiError } from "@/lib/api-helpers";
import { assertTeacherOwnsStudent } from "@/lib/permissions";
import { writeAudit } from "@/lib/audit";

const updateSchema = z.object({
  lessonDate: z.string().optional(),
  startTime: z.string().optional().nullable(),
  endTime: z.string().optional().nullable(),
  content: z.string().min(1).optional(),
  incidentNote: z.string().optional().nullable(),
  teacherComment: z.string().optional().nullable(),
  nextGoal: z.string().optional().nullable(),
  learningStatus: z.string().optional().nullable()
});

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string; lessonId: string } }
) {
  try {
    const session = await requireSession();
    const userId = (session.user as any).id;
    await assertTeacherOwnsStudent(userId, params.id);

    const lesson = await prisma.lessonRecord.findUnique({
      where: { id: params.lessonId }
    });
    if (!lesson || lesson.studentId !== params.id) return fail("记录不存在", 404);
    return ok(lesson);
  } catch (e) {
    return handleApiError(e);
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string; lessonId: string } }
) {
  try {
    const session = await requireSession();
    const userId = (session.user as any).id;
    await assertTeacherOwnsStudent(userId, params.id);

    const body = await req.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) return fail("输入无效", 400);

    const d = parsed.data;
    const lesson = await prisma.lessonRecord.update({
      where: { id: params.lessonId },
      data: {
        ...(d.lessonDate !== undefined && { lessonDate: new Date(d.lessonDate) }),
        ...(d.startTime !== undefined && { startTime: d.startTime }),
        ...(d.endTime !== undefined && { endTime: d.endTime }),
        ...(d.content !== undefined && { content: d.content }),
        ...(d.incidentNote !== undefined && { incidentNote: d.incidentNote }),
        ...(d.teacherComment !== undefined && { teacherComment: d.teacherComment }),
        ...(d.nextGoal !== undefined && { nextGoal: d.nextGoal }),
        ...(d.learningStatus !== undefined && { learningStatus: d.learningStatus }),
        updatedBy: userId
      }
    });

    await writeAudit({
      actorId: userId,
      action: "LESSON_EDIT",
      targetType: "LessonRecord",
      targetId: lesson.id,
      detail: { action: "UPDATE", studentId: params.id }
    });

    return ok(lesson);
  } catch (e) {
    return handleApiError(e);
  }
}