import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { requireSession, ok, fail, handleApiError } from "@/lib/api-helpers";
import { assertParentOwnsStudent } from "@/lib/permissions";

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await requireSession();
    const userId = (session.user as any).id;
    await assertParentOwnsStudent(userId, params.id);

    const student = await prisma.student.findUnique({
      where: { id: params.id },
      include: {
        currentLevel: true,
        assignments: {
          where: { endedAt: null },
          include: { teacher: true }
        },
        lessons: { orderBy: { lessonDate: "desc" }, take: 5 },
        skillProgress: { include: { skill: true } }
      }
    });

    if (!student) return fail("学生不存在", 404);
    return ok(student);
  } catch (e) {
    return handleApiError(e);
  }
}