import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { requireSession, ok, fail, handleApiError } from "@/lib/api-helpers";
import { assertAdmin } from "@/lib/permissions";
import { writeAudit } from "@/lib/audit";
import { createTeacherSchema } from "@/lib/validators/account";

export async function GET() {
  try {
    const session = await requireSession();
    assertAdmin((session.user as any).role);

    const teachers = await prisma.teacher.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { email: true, status: true } },
        assignments: { where: { endedAt: null }, include: { student: true } }
      }
    });

    return ok(teachers);
  } catch (e) {
    return handleApiError(e);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireSession();
    assertAdmin((session.user as any).role);

    const body = await req.json();
    const parsed = createTeacherSchema.safeParse(body);
    if (!parsed.success) {
      return fail(parsed.error.errors[0]?.message || "输入无效", 400);
    }

    const { email, password, fullName, phone, bio, minLevelOrder, maxLevelOrder } = parsed.data;

    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) return fail("该邮箱已被使用", 400);

    const passwordHash = await bcrypt.hash(password, 10);

    const teacher = await prisma.user.create({
    data: {
        email,
        passwordHash,
        role: "TEACHER",
        status: "ACTIVE",
        teacher: {
        create: {
            fullName,
            phone: phone || null,
            bio: bio || null,
            minLevelOrder: minLevelOrder ?? null,
            maxLevelOrder: maxLevelOrder ?? null
        }
        }
    },
    include: { teacher: true }
    });

    await writeAudit({
      actorId: (session.user as any).id,
      action: "STUDENT_CREATE",
      targetType: "Teacher",
      targetId: teacher.teacher!.id,
      detail: { email, fullName }
    });

    return ok({ id: teacher.teacher!.id, email, fullName }, 201);
  } catch (e) {
    return handleApiError(e);
  }
}