import { prisma } from "@/lib/db";
import { requireSession, ok, handleApiError } from "@/lib/api-helpers";
import { assertAdmin } from "@/lib/permissions";

export async function GET() {
  try {
    const session = await requireSession();
    assertAdmin((session.user as any).role);

    const rows = await prisma.levelChangeRequest.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        student: { include: { currentLevel: true } },
        fromLevel: true,
        toLevel: true
      }
    });

    return ok(rows);
  } catch (e) {
    return handleApiError(e);
  }
}