import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { requireSession, ok, handleApiError } from "@/lib/api-helpers";
import { assertParentOwnsStudent } from "@/lib/permissions";

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await requireSession();
    const userId = (session.user as any).id;
    await assertParentOwnsStudent(userId, params.id);

    const progress = await prisma.studentSkillProgress.findMany({
      where: { studentId: params.id },
      include: { skill: { include: { level: true } } }
    });

    return ok(progress);
  } catch (e) {
    return handleApiError(e);
  }
}