import { prisma } from "@/lib/db";
import { requireSession, ok, handleApiError } from "@/lib/api-helpers";
import { assertAdmin } from "@/lib/permissions";

export async function GET() {
  try {
    const session = await requireSession();
    assertAdmin((session.user as any).role);

    const lessons = await prisma.lessonRecord.findMany({
      orderBy: { lessonDate: "desc" },
      take: 200,
      include: {
        student: { select: { id: true, fullName: true } },
        teacher: { select: { id: true, fullName: true } }
      }
    });

    return ok(lessons);
  } catch (e) {
    return handleApiError(e);
  }
}