import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { requireSession, ok, fail, handleApiError } from "@/lib/api-helpers";
import { assertAdmin } from "@/lib/permissions";
import { writeAudit } from "@/lib/audit";
import { createStudentSchema } from "@/lib/validators/student";

export async function GET() {
  try {
    const session = await requireSession();
    const role = (session.user as any).role;
    assertAdmin(role);

    const students = await prisma.student.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        currentLevel: true,
        parents: { include: { parent: { include: { user: true } } } },
        assignments: {
          where: { endedAt: null },
          include: { teacher: true }
        }
      }
    });

    return ok(students);
  } catch (e) {
    return handleApiError(e);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireSession();
    const role = (session.user as any).role;
    assertAdmin(role);

    const body = await req.json();
    const parsed = createStudentSchema.safeParse(body);
    if (!parsed.success) {
      return fail(parsed.error.errors[0]?.message || "输入无效", 400);
    }

    const data = parsed.data;
    const student = await prisma.student.create({
      data: {
        fullName: data.fullName,
        nickname: data.nickname || null,
        avatarUrl: data.avatarUrl || null,
        birthDate: data.birthDate ? new Date(data.birthDate) : null,
        gender: data.gender || null,
        currentLevelId: data.currentLevelId || null
      }
    });

    await writeAudit({
      actorId: (session.user as any).id,
      action: "STUDENT_CREATE",
      targetType: "Student",
      targetId: student.id,
      detail: { fullName: student.fullName }
    });

    return ok(student, 201);
  } catch (e) {
    return handleApiError(e);
  }
}