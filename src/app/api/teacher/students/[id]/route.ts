import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { requireSession, ok, fail, handleApiError } from "@/lib/api-helpers";
import { assertTeacherOwnsStudent } from "@/lib/permissions";

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await requireSession();
    const userId = (session.user as any).id;
    await assertTeacherOwnsStudent(userId, params.id);

    const student = await prisma.student.findUnique({
      where: { id: params.id },
      select: {
        id: true,
        fullName: true,
        nickname: true,
        birthDate: true,
        gender: true,
        status: true,
        currentLevel: {
          include: {
            skills: {
              orderBy: { order: "asc" }
            }
          }
        },
        skillProgress: {
          where: { studentId: params.id }
        },
        assignments: {
          where: { endedAt: null },
          select: { teacher: { select: { id: true, fullName: true } } }
        },
        lessons: { orderBy: { lessonDate: "desc" }, take: 20 }
      }
    });

    if (!student) return fail("学生不存在", 404);
    return ok(student);
  } catch (e) {
    return handleApiError(e);
  }
}