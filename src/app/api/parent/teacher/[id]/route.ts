import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { requireSession, ok, fail, handleApiError } from "@/lib/api-helpers";
import { assertParent } from "@/lib/permissions";

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await requireSession();
    assertParent((session.user as any).role);

    const teacher = await prisma.teacher.findUnique({
      where: { id: params.id },
      select: { id: true, fullName: true, phone: true, bio: true }
    });

    if (!teacher) return fail("老师不存在", 404);
    return ok(teacher);
  } catch (e) {
    return handleApiError(e);
  }
}