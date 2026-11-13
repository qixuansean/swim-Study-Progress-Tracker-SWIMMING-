import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireSession, ok, fail, handleApiError } from "@/lib/api-helpers";
import { assertAdmin } from "@/lib/permissions";
import { writeAudit } from "@/lib/audit";

const updateLevelSchema = z.object({
  animalName: z.string().min(1).max(20).optional(),
  englishName: z.string().min(1).max(30).optional(),
  emoji: z.string().min(1).max(10).optional(),
  imageUrl: z.string().max(500).optional().nullable(),
  stageGoal: z.string().min(1).max(200).optional(),
  learningGoal: z.string().max(1000).optional().nullable(),
  upgradeRule: z.string().max(1000).optional().nullable(),
  isActive: z.boolean().optional()
});

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await requireSession();
    assertAdmin((session.user as any).role);

    const level = await prisma.level.findUnique({
      where: { id: params.id },
      include: { skills: { orderBy: { order: "asc" } } }
    });

    if (!level) return fail("等级不存在", 404);
    return ok(level);
  } catch (e) {
    return handleApiError(e);
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await requireSession();
    assertAdmin((session.user as any).role);

    const body = await req.json();
    const parsed = updateLevelSchema.safeParse(body);
    if (!parsed.success) {
      return fail(parsed.error.errors[0]?.message || "输入无效", 400);
    }

    const level = await prisma.level.update({
      where: { id: params.id },
      data: parsed.data
    });

    await writeAudit({
      actorId: (session.user as any).id,
      action: "LEVEL_CHANGE",
      targetType: "Level",
      targetId: level.id,
      detail: parsed.data
    });

    return ok(level);
  } catch (e) {
    return handleApiError(e);
  }
}