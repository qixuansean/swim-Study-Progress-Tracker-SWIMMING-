import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { requireSession, ok, fail, handleApiError } from "@/lib/api-helpers";
import { assertAdmin } from "@/lib/permissions";
import { writeAudit } from "@/lib/audit";
import { updateStudentSchema } from "@/lib/validators/student";

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await requireSession();
    assertAdmin((session.user as any).role);

    const student = await prisma.student.findUnique({
      where: { id: params.id },
      include: {
        currentLevel: true,
        parents: { include: { parent: { include: { user: true } } } },
        assignments: { where: { endedAt: null }, include: { teacher: true } }
      }
    });

    if (!student) return fail("学生不存在", 404);
    return ok(student);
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
    const parsed = updateStudentSchema.safeParse(body);
    if (!parsed.success) {
      return fail(parsed.error.errors[0]?.message || "输入无效", 400);
    }

    const data = parsed.data;
    const student = await prisma.student.update({
      where: { id: params.id },
      data: {
        ...(data.fullName !== undefined && { fullName: data.fullName }),
        ...(data.nickname !== undefined && { nickname: data.nickname }),
        ...(data.avatarUrl !== undefined && { avatarUrl: data.avatarUrl }),
        ...(data.birthDate !== undefined && {
          birthDate: data.birthDate ? new Date(data.birthDate) : null
        }),
        ...(data.gender !== undefined && { gender: data.gender }),
        ...(data.currentLevelId !== undefined && {
          currentLevelId: data.currentLevelId
        }),
        ...(data.status !== undefined && { status: data.status })
      }
    });

    await writeAudit({
      actorId: (session.user as any).id,
      action: data.status === "DISABLED" ? "STUDENT_DISABLE" : "STUDENT_UPDATE",
      targetType: "Student",
      targetId: student.id,
      detail: data
    });

    return ok(student);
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

    const student = await prisma.student.findUnique({
      where: { id: params.id },
      select: { fullName: true }
    });
    if (!student) return fail("学生不存在", 404);

    await prisma.student.delete({ where: { id: params.id } });

    await writeAudit({
      actorId: adminId,
      action: "STUDENT_DISABLE",
      targetType: "Student",
      targetId: params.id,
      detail: { fullName: student.fullName, action: "DELETE" }
    });

    return ok({ deleted: true });
  } catch (e) {
    return handleApiError(e);
  }
}