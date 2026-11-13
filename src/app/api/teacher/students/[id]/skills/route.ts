import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { requireSession, ok, fail, handleApiError } from "@/lib/api-helpers";
import { assertTeacherOwnsStudent } from "@/lib/permissions";

export async function POST(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await requireSession();
    const userId = (session.user as any).id;
    await assertTeacherOwnsStudent(userId, params.id);

    const student = await prisma.student.findUnique({
      where: { id: params.id },
      select: { currentLevelId: true }
    });
    if (!student?.currentLevelId) return fail("学生未指定等级", 400);

    const skills = await prisma.skill.findMany({
      where: { levelId: student.currentLevelId }
    });
    if (skills.length === 0) return fail("该等级没有配置技能", 400);

    for (const skill of skills) {
      await prisma.studentSkillProgress.upsert({
        where: {
          studentId_skillId: { studentId: params.id, skillId: skill.id }
        },
        update: {},
        create: {
          studentId: params.id,
          skillId: skill.id,
          status: "NOT_STARTED",
          updatedBy: userId
        }
      });
    }

    return ok({ initialized: skills.length });
  } catch (e) {
    return handleApiError(e);
  }
}