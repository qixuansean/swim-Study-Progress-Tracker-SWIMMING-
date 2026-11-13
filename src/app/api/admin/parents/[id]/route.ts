import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireSession, ok, fail, handleApiError } from "@/lib/api-helpers";
import { assertAdmin } from "@/lib/permissions";
import { writeAudit } from "@/lib/audit";

const updateParentSchema = z.object({
  fullName: z.string().min(1, "姓名不能为空").max(50).optional(),
  phone: z.string().max(30).nullable().optional()
});

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await requireSession();
    assertAdmin((session.user as any).role);

    const parent = await prisma.parent.findUnique({
      where: { id: params.id },
      include: {
        user: { select: { email: true, status: true } },
        children: { include: { student: true } }
      }
    });

    if (!parent) return fail("家长不存在", 404);
    return ok(parent);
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
    const parsed = updateParentSchema.safeParse(body);
    if (!parsed.success) {
      return fail(parsed.error.errors[0]?.message || "输入无效", 400);
    }

    const parent = await prisma.parent.update({
      where: { id: params.id },
      data: parsed.data
    });

    await writeAudit({
      actorId: (session.user as any).id,
      action: "PARENT_UPDATE",
      targetType: "Parent",
      targetId: parent.id,
      detail: { ...parsed.data, action: "UPDATE" }
    });

    return ok(parent);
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

    const parent = await prisma.parent.findUnique({
      where: { id: params.id },
      select: { userId: true, fullName: true }
    });
    if (!parent) return fail("家长不存在", 404);

    await prisma.user.delete({ where: { id: parent.userId } });

    await writeAudit({
      actorId: adminId,
      action: "ACCOUNT_DISABLE",
      targetType: "Parent",
      targetId: params.id,
      detail: { fullName: parent.fullName, action: "DELETE" }
    });

    return ok({ deleted: true });
  } catch (e) {
    return handleApiError(e);
  }
}