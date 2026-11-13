import { prisma } from "@/lib/db";
import { requireSession, ok, handleApiError } from "@/lib/api-helpers";
import { assertAdmin } from "@/lib/permissions";

export async function GET() {
  try {
    const session = await requireSession();
    assertAdmin((session.user as any).role);

    const logs = await prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 200,
      include: { actor: { select: { email: true, role: true } } }
    });

    return ok(logs);
  } catch (e) {
    return handleApiError(e);
  }
}