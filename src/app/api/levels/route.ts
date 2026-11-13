import { prisma } from "@/lib/db";
import { requireSession, ok, handleApiError } from "@/lib/api-helpers";

export async function GET() {
  try {
    await requireSession();

    const levels = await prisma.level.findMany({
      where: { isActive: true },
      orderBy: { order: "asc" }
    });

    return ok(levels);
  } catch (e) {
    return handleApiError(e);
  }
}