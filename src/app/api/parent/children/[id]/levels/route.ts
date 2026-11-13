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

    const history = await prisma.levelHistory.findMany({
      where: { studentId: params.id },
      orderBy: { createdAt: "desc" },
      include: { fromLevel: true, toLevel: true }
    });

    return ok(history);
  } catch (e) {
    return handleApiError(e);
  }
}