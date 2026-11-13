import { NextRequest } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { requireSession, ok, fail, handleApiError } from "@/lib/api-helpers";
import { assertParent } from "@/lib/permissions";

const updateSchema = z.object({
  fullName: z.string().min(1).max(50).optional(),
  phone: z.string().max(30).optional().nullable(),
  newPassword: z.string().min(6).optional()
});

export async function GET() {
  try {
    const session = await requireSession();
    assertParent((session.user as any).role);

    const parent = await prisma.parent.findUnique({
      where: { userId: (session.user as any).id },
      include: { user: { select: { email: true } } }
    });
    if (!parent) return fail("家长档案不存在", 404);

    return ok({
      fullName: parent.fullName,
      phone: parent.phone,
      email: parent.user.email
    });
  } catch (e) {
    return handleApiError(e);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await requireSession();
    assertParent((session.user as any).role);
    const userId = (session.user as any).id;

    const body = await req.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) return fail("输入无效", 400);

    const { fullName, phone, newPassword } = parsed.data;

    await prisma.parent.update({
      where: { userId },
      data: {
        ...(fullName !== undefined && { fullName }),
        ...(phone !== undefined && { phone })
      }
    });

    if (newPassword) {
      const passwordHash = await bcrypt.hash(newPassword, 10);
      await prisma.user.update({
        where: { id: userId },
        data: { passwordHash }
      });
    }

    return ok({ updated: true });
  } catch (e) {
    return handleApiError(e);
  }
}