import { prisma } from "@/lib/db";
import { requireSession, ok, handleApiError } from "@/lib/api-helpers";
import { assertAdmin } from "@/lib/permissions";

export async function GET() {
  try {
    const session = await requireSession();
    assertAdmin((session.user as any).role);

    const levels = await prisma.level.findMany({
      orderBy: { order: "asc" }
    });

    return ok(levels);
  } catch (e) {
    return handleApiError(e);
  }
}