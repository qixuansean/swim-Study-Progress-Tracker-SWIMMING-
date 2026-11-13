import crypto from "node:crypto";
import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { ok, fail } from "@/lib/api-helpers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const schema = z.object({
  email: z.string().email("请输入有效的邮箱地址")
});

const TOKEN_TTL_MS = 30 * 60 * 1000; // 30 分钟

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return fail(parsed.error.errors[0]?.message || "输入无效", 400);
    }

    const email = parsed.data.email.trim().toLowerCase();

    // 为避免泄露账号是否存在，无论邮箱是否注册都返回同样的成功提示。
    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, email: true, status: true }
    });

    if (user && user.status === "ACTIVE") {
      const token = crypto.randomBytes(32).toString("hex");
      const expiresAt = new Date(Date.now() + TOKEN_TTL_MS);

      // 同一账号只保留最新一条重置令牌
      await prisma.passwordResetToken.deleteMany({
        where: { userId: user.id }
      });
      await prisma.passwordResetToken.create({
        data: { userId: user.id, token, expiresAt }
      });

      const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
      const resetUrl = `${baseUrl.replace(/\/$/, "")}/reset-password?token=${token}`;

      // 目前没有邮件服务，重置链接直接打印到终端
      console.log(`重置链接：${resetUrl}`);
    }

    return ok({
      message: "如果该邮箱已注册，重置链接已生成。请联系管理员查看服务器终端。"
    });
  } catch (error) {
    console.error("[forgot-password]", error);
    return fail("服务器内部错误", 500);
  }
}
