import { prisma } from "@/lib/db";
import { requireSession, ok, handleApiError } from "@/lib/api-helpers";

export async function GET() {
  try {
    const session = await requireSession();
    const userId = (session.user as any).id;

    const parent = await prisma.parent.findUnique({
      where: { userId },
      include: {
        children: {
          include: { student: { include: { currentLevel: true } } }
        }
      }
    });

    if (!parent) return ok([]);

    return ok(parent.children.map((c) => c.student));
  } catch (e) {
    return handleApiError(e);
  }
}