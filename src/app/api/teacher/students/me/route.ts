import { NextRequest } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { requireSession, ok, fail, handleApiError } from "@/lib/api-helpers";
import { assertTeacher } from "@/lib/permissions";

const updateSchema = z.object({
  fullName: z.string().min(1).max(50).optional(),
  phone: z.string().max(30).optional().nullable(),
  bio: z.string().max(500).optional().nullable(),
  newPassword: z.string().min(6).optional()
});

export async function GET() {
  try {
    const session = await requireSession();
    assertTeacher((session.user as any).role);

    const teacher = await prisma.teacher.findUnique({
      where: { userId: (session.user as any).id },
      include: { user: { select: { email: true } } }
    });
    if (!teacher) return fail("老师档案不存在", 404);

    return ok({
      fullName: teacher.fullName,
      phone: teacher.phone,
      bio: teacher.bio,
      email: teacher.user.email
    });
  } catch (e) {
    return handleApiError(e);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await requireSession();
    assertTeacher((session.user as any).role);
    const userId = (session.user as any).id;

    const body = await req.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) return fail("输入无效", 400);

    const { fullName, phone, bio, newPassword } = parsed.data;

    await prisma.teacher.update({
      where: { userId },
      data: {
        ...(fullName !== undefined && { fullName }),
        ...(phone !== undefined && { phone }),
        ...(bio !== undefined && { bio })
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