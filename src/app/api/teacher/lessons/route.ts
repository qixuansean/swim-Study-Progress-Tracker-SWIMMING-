import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireSession, ok, fail, handleApiError } from "@/lib/api-helpers";
import { assertTeacher, teacherOwnsStudent } from "@/lib/permissions";
import { writeAudit } from "@/lib/audit";

const skillUpdateSchema = z.object({
  skillId: z.string().min(1),
  status: z.enum(["NOT_STARTED", "LEARNING", "MASTERED"])
});

const createSchema = z.object({
  studentId: z.string().min(1),
  lessonDate: z.string(),
  startTime: z.string().optional().nullable(),
  endTime: z.string().optional().nullable(),
  content: z.string().min(1),
  attendance: z.enum(["PRESENT", "ABSENT", "LEAVE"]).optional(),
  verifiedByBiometric: z.boolean().optional(),
  incidentNote: z.string().optional().nullable(),
  teacherComment: z.string().optional().nullable(),
  nextGoal: z.string().optional().nullable(),
  learningStatus: z.string().optional().nullable(),
  skillUpdates: z.array(skillUpdateSchema).optional()
});

export async function GET() {
  try {
    const session = await requireSession();
    assertTeacher((session.user as any).role);
    const userId = (session.user as any).id;

    const teacher = await prisma.teacher.findUnique({
      where: { userId },
      select: { id: true }
    });
    if (!teacher) return ok([]);

    const lessons = await prisma.lessonRecord.findMany({
      where: { teacherId: teacher.id },
      orderBy: { lessonDate: "desc" },
      include: { student: { select: { id: true, fullName: true } } }
    });

    return ok(lessons);
  } catch (e) {
    return handleApiError(e);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireSession();
    assertTeacher((session.user as any).role);
    const userId = (session.user as any).id;

    const body = await req.json();
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) return fail(parsed.error.errors[0]?.message || "输入无效", 400);

    const owns = await teacherOwnsStudent(userId, parsed.data.studentId);
    if (!owns) return fail("无权为该学生创建课程记录", 403);

    const teacher = await prisma.teacher.findUnique({
      where: { userId },
      select: { id: true }
    });
    if (!teacher) return fail("老师档案不存在", 400);

    const d = parsed.data;
    const attendance = d.attendance || "PRESENT";

    const result = await prisma.$transaction(async (tx) => {
      const lesson = await tx.lessonRecord.create({
        data: {
          studentId: d.studentId,
          teacherId: teacher.id,
          lessonDate: new Date(d.lessonDate),
          startTime: d.startTime || null,
          endTime: d.endTime || null,
          content: d.content,
          attendance,
          verifiedByBiometric: d.verifiedByBiometric ?? false,
          incidentNote: d.incidentNote || null,
          teacherComment: d.teacherComment || null,
          nextGoal: d.nextGoal || null,
          learningStatus: d.learningStatus || null,
          createdBy: userId,
          updatedBy: userId
        }
      });

      // 同步技能进度
      if (d.skillUpdates && d.skillUpdates.length > 0) {
        for (const item of d.skillUpdates) {
          await tx.studentSkillProgress.upsert({
            where: {
              studentId_skillId: {
                studentId: d.studentId,
                skillId: item.skillId
              }
            },
            create: {
              studentId: d.studentId,
              skillId: item.skillId,
              status: item.status,
              updatedBy: userId
            },
            update: {
              status: item.status,
              updatedBy: userId
            }
          });
        }
      }

      return { lesson };
    });

    await writeAudit({
      actorId: userId,
      action: "LESSON_EDIT",
      targetType: "LessonRecord",
      targetId: result.lesson.id,
      detail: {
        studentId: d.studentId,
        action: "CREATE",
        skillUpdates: d.skillUpdates?.length || 0
      }
    });

    return ok(result.lesson, 201);
  } catch (e) {
    return handleApiError(e);
  }
}