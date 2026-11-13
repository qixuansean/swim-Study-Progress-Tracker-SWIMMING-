import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireSession, ok, fail, handleApiError } from "@/lib/api-helpers";
import { assertTeacher } from "@/lib/permissions";
import { writeAudit } from "@/lib/audit";

const batchLessonSchema = z.object({
  studentIds: z.array(z.string()).min(1, "请至少选择一位学生"),
  lessonDate: z.string().min(1, "请选择日期"),
  startTime: z.string().optional().nullable(),
  endTime: z.string().optional().nullable(),
  content: z.string().min(1, "请输入上课内容"),
  incidentNote: z.string().optional().nullable(),
  teacherComment: z.string().optional().nullable(),
  nextGoal: z.string().optional().nullable()
});

export async function POST(req: NextRequest) {
  try {
    const session = await requireSession();
    assertTeacher((session.user as any).role);
    const userId = (session.user as any).id;

    const teacher = await prisma.teacher.findUnique({
      where: { userId },
      select: { id: true }
    });
    if (!teacher) return fail("教师档案不存在", 400);

    const body = await req.json();
    const parsed = batchLessonSchema.safeParse(body);
    if (!parsed.success) {
      return fail(parsed.error.errors[0]?.message || "输入参数无效", 400);
    }

    const { studentIds, lessonDate, startTime, endTime, content, incidentNote, teacherComment, nextGoal } = parsed.data;

    // 校验选择的学生是否都是该老师带的学生
    const assignments = await prisma.studentTeacherAssignment.findMany({
      where: {
        teacherId: teacher.id,
        studentId: { in: studentIds },
        endedAt: null
      },
      select: { studentId: true }
    });
    const validStudentIds = assignments.map((a) => a.studentId);
    if (validStudentIds.length === 0) {
      return fail("没有匹配的班级学员", 400);
    }

    // 事务批量创建打卡记录并扣减课时
    const result = await prisma.$transaction(async (tx) => {
      const records = [];
      for (const sid of validStudentIds) {
        const lesson = await tx.lessonRecord.create({
          data: {
            studentId: sid,
            teacherId: teacher.id,
            lessonDate: new Date(lessonDate),
            startTime: startTime || null,
            endTime: endTime || null,
            content,
            attendance: "PRESENT",
            incidentNote: incidentNote || null,
            teacherComment: teacherComment || null,
            nextGoal: nextGoal || null,
            createdBy: userId,
            updatedBy: userId
          }
        });

        records.push(lesson);
      }
      return records;
    });

    await writeAudit({
      actorId: userId,
      action: "LESSON_EDIT",
      targetType: "LessonRecord",
      targetId: result[0]?.id || "BATCH",
      detail: {
        action: "BATCH_CREATE",
        count: result.length,
        studentIds: validStudentIds
      }
    });

    return ok({ count: result.length }, 201);
  } catch (e) {
    return handleApiError(e);
  }
}
