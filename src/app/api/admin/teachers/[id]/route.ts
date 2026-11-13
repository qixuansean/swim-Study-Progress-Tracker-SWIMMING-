import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireSession, ok, fail, handleApiError } from "@/lib/api-helpers";
import { assertAdmin } from "@/lib/permissions";
import { writeAudit } from "@/lib/audit";

const updateSchema = z.object({
  fullName: z.string().min(1, "姓名不能为空").max(50).optional(),
  phone: z.string().max(30).nullable().optional(),
  bio: z.string().max(500).nullable().optional(),
  minLevelOrder: z.number().int().min(1).max(10).nullable().optional(),
  maxLevelOrder: z.number().int().min(1).max(10).nullable().optional()
});

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await requireSession();
    assertAdmin((session.user as any).role);
    const teacher = await prisma.teacher.findUnique({
      where: { id: params.id },
      include: {
        user: { select: { email: true, status: true } },
        assignments: { where: { endedAt: null }, include: { student: true } },
        lessons: {
          orderBy: { lessonDate: "desc" },
          take: 50,
          include: { student: { select: { id: true, fullName: true } } }
        }
      }
    });
    if (!teacher) return fail("老师不存在", 404);
    return ok(teacher);
  } catch (e) {
    return handleApiError(e);
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await requireSession();
    assertAdmin((session.user as any).role);
    const body = await req.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) return fail("输入无效", 400);

    const teacher = await prisma.teacher.update({
      where: { id: params.id },
      data: parsed.data
    });

    await writeAudit({
      actorId: (session.user as any).id,
      action: "TEACHER_UPDATE",
      targetType: "Teacher",
      targetId: teacher.id,
      detail: { ...parsed.data, action: "UPDATE" }
    });

    return ok(teacher);
  } catch (e) {
    return handleApiError(e);
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await requireSession();
    const adminId = (session.user as any).id;
    assertAdmin((session.user as any).role);

    const teacher = await prisma.teacher.findUnique({
      where: { id: params.id },
      select: { userId: true, fullName: true }
    });
    if (!teacher) return fail("老师不存在", 404);

    // 删除 User 会级联删除 Teacher（onDelete: Cascade）
    await prisma.user.delete({ where: { id: teacher.userId } });

    await writeAudit({
      actorId: adminId,
      action: "ACCOUNT_DISABLE",
      targetType: "Teacher",
      targetId: params.id,
      detail: { fullName: teacher.fullName, action: "DELETE" }
    });

    return ok({ deleted: true });
  } catch (e) {
    return handleApiError(e);
  }
}