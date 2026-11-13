import { NextRequest } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { ok, fail } from "@/lib/api-helpers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const schema = z.object({
  token: z.string().min(1, "缺少重置令牌"),
  password: z.string().min(6, "新密码至少 6 位")
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return fail(parsed.error.errors[0]?.message || "输入无效", 400);
    }

    const { token, password } = parsed.data;

    const record = await prisma.passwordResetToken.findUnique({
      where: { token },
      select: {
        id: true,
        userId: true,
        expiresAt: true,
        usedAt: true,
        user: { select: { status: true } }
      }
    });

    if (!record || record.usedAt || record.expiresAt.getTime() < Date.now()) {
      return fail("重置链接无效或已过期，请重新申请", 400);
    }

    if (record.user.status !== "ACTIVE") {
      return fail("账号已停用，请联系管理员", 403);
    }

    const passwordHash = await bcrypt.hash(password, 10);

    await prisma.$transaction([
      prisma.user.update({
        where: { id: record.userId },
        data: { passwordHash }
      }),
      prisma.passwordResetToken.update({
        where: { id: record.id },
        data: { usedAt: new Date() }
      })
    ]);

    return ok({ message: "密码已重置，请使用新密码登录。" });
  } catch (error) {
    console.error("[reset-password]", error);
    return fail("服务器内部错误", 500);
  }
}
