import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { requireSession, ok, fail, handleApiError } from "@/lib/api-helpers";
import { assertAdmin } from "@/lib/permissions";
import { writeAudit } from "@/lib/audit";
import { createParentSchema } from "@/lib/validators/account";

export async function GET() {
  try {
    const session = await requireSession();
    assertAdmin((session.user as any).role);

    const parents = await prisma.parent.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { email: true, status: true } },
        children: { include: { student: true } }
      }
    });

    return ok(parents);
  } catch (e) {
    return handleApiError(e);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireSession();
    assertAdmin((session.user as any).role);

    const body = await req.json();
    const parsed = createParentSchema.safeParse(body);
    if (!parsed.success) {
      return fail(parsed.error.errors[0]?.message || "输入无效", 400);
    }

    const { email, password, fullName, phone } = parsed.data;

    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) return fail("该邮箱已被使用", 400);

    const passwordHash = await bcrypt.hash(password, 10);

    const parent = await prisma.user.create({
      data: {
        email,
        passwordHash,
        role: "PARENT",
        status: "ACTIVE",
        parent: {
          create: { fullName, phone: phone || null }
        }
      },
      include: { parent: true }
    });

    await writeAudit({
      actorId: (session.user as any).id,
      action: "PARENT_LINK",
      targetType: "Parent",
      targetId: parent.parent!.id,
      detail: { email, fullName }
    });

    return ok({ id: parent.parent!.id, email, fullName }, 201);
  } catch (e) {
    return handleApiError(e);
  }
}