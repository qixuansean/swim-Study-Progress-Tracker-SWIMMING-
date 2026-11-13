import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireSession, ok, fail, handleApiError } from "@/lib/api-helpers";
import { assertTeacher } from "@/lib/permissions";
import { writeAudit } from "@/lib/audit";

const attendanceSchema = z.object({
  attendance: z.enum(["PRESENT", "ABSENT", "LEAVE"])
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await requireSession();
    assertTeacher((session.user as any).role);
    const userId = (session.user as any).id;

    const teacher = await prisma.teacher.findUnique({
      where: { userId },
      select: { id: true }
    });
    if (!teacher) return fail("老师档案不存在", 400);

    const lesson = await prisma.lessonRecord.findUnique({
      where: { id: params.id },
      select: { id: true, teacherId: true, studentId: true, attendance: true }
    });
    if (!lesson) return fail("课程记录不存在", 404);

    // 老师只能修改自己创建的课程记录
    if (lesson.teacherId !== teacher.id) {
      return fail("只能修改自己的课程记录", 403);
    }

    const body = await req.json();
    const parsed = attendanceSchema.safeParse(body);
    if (!parsed.success) return fail("考勤状态无效", 400);

    const next = parsed.data.attendance;
    const prev = lesson.attendance;

    const result = await prisma.$transaction(async (tx) => {
      const updated = await tx.lessonRecord.update({
        where: { id: lesson.id },
        data: {
          attendance: next,
          updatedBy: userId
        }
      });

      return { updated };
    });

    await writeAudit({
      actorId: userId,
      action: "LESSON_EDIT",
      targetType: "LessonRecord",
      targetId: lesson.id,
      detail: {
        action: "ATTENDANCE",
        studentId: lesson.studentId,
        attendance: next
      }
    });

    return ok(result.updated);
  } catch (e) {
    return handleApiError(e);
  }
}