import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { requireSession, ok, fail, handleApiError } from "@/lib/api-helpers";
import { assertAdmin } from "@/lib/permissions";
import { writeAudit } from "@/lib/audit";
import { assignTeacherSchema } from "@/lib/validators/account";

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await requireSession();
    assertAdmin((session.user as any).role);

    const body = await req.json();
    const parsed = assignTeacherSchema.safeParse(body);
    if (!parsed.success) {
      return fail(parsed.error.errors[0]?.message || "输入无效", 400);
    }

    const { teacherId, isPrimary } = parsed.data;

    // 结束该学生当前所有未结束的分配（如果这次设为主老师）
    if (isPrimary !== false) {
      await prisma.studentTeacherAssignment.updateMany({
        where: { studentId: params.id, endedAt: null },
        data: { endedAt: new Date() }
      });
    }

        // 校验老师带教范围
    const teacher = await prisma.teacher.findUnique({
    where: { id: teacherId },
    select: { minLevelOrder: true, maxLevelOrder: true }
    });
    if (!teacher) return fail("老师不存在", 400);

    const student = await prisma.student.findUnique({
    where: { id: params.id },
    select: { currentLevel: { select: { order: true } } }
    });
    const order = student?.currentLevel?.order;
    if (order != null) {
    if (teacher.minLevelOrder !== null && order < teacher.minLevelOrder) {
        return fail(`该老师只能带 Level ${teacher.minLevelOrder} 及以上的学生`, 400);
    }
    if (teacher.maxLevelOrder !== null && order > teacher.maxLevelOrder) {
        return fail(`该老师只能带 Level ${teacher.maxLevelOrder} 及以下的学生`, 400);
    }
    }

    const assignment = await prisma.studentTeacherAssignment.create({
      data: {
        studentId: params.id,
        teacherId,
        isPrimary: isPrimary !== false,
        endedAt: null
      }
    });

    await writeAudit({
      actorId: (session.user as any).id,
      action: "TEACHER_REASSIGN",
      targetType: "Student",
      targetId: params.id,
      detail: { teacherId, isPrimary }
    });

    return ok(assignment, 201);
  } catch (e) {
    return handleApiError(e);
  }
}