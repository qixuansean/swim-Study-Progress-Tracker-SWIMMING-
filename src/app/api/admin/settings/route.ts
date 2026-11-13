import { prisma } from "@/lib/db";
import { requireSession, ok, handleApiError } from "@/lib/api-helpers";
import { assertAdmin } from "@/lib/permissions";

export async function GET() {
  try {
    const session = await requireSession();
    assertAdmin((session.user as any).role);

    const [levelCount, skillCount] = await Promise.all([
      prisma.level.count(),
      prisma.skill.count()
    ]);

    return ok({
      platformName: "游泳教学管理平台",
      platformNameEn: "Swimming Learning Management System",
      defaultLocale: "zh-CN",
      levelCount,
      skillCount,
      allowParentSelfRegister: false
    });
  } catch (e) {
    return handleApiError(e);
  }
}