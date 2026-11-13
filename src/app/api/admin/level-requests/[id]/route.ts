import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireSession, ok, fail, handleApiError } from "@/lib/api-helpers";
import { assertAdmin } from "@/lib/permissions";
import { writeAudit } from "@/lib/audit";

const schema = z.object({
  action: z.enum(["APPROVE", "REJECT"]),
  reviewNote: z.string().max(500).optional().nullable()
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await requireSession();
    const adminUserId = (session.user as any).id;
    assertAdmin((session.user as any).role);

    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) return fail("参数无效", 400);

    const request = await prisma.levelChangeRequest.findUnique({
      where: { id: params.id }
    });
    if (!request) return fail("申请不存在", 404);
    if (request.status !== "PENDING") return fail("该申请已处理", 400);

    const { action, reviewNote } = parsed.data;

    if (action === "APPROVE") {
      await prisma.$transaction(async (tx) => {
        await tx.student.update({
          where: { id: request.studentId },
          data: { currentLevelId: request.toLevelId }
        });
        await tx.levelHistory.create({
          data: {
            studentId: request.studentId,
            fromLevelId: request.fromLevelId,
            toLevelId: request.toLevelId,
            changedBy: adminUserId,
            reason: reviewNote || "管理员批准升级申请"
          }
        });
        await tx.levelChangeRequest.update({
          where: { id: request.id },
          data: {
            status: "APPROVED",
            reviewedBy: adminUserId,
            reviewNote: reviewNote || null,
            reviewedAt: new Date()
          }
        });
      });

      await writeAudit({
        actorId: adminUserId,
        action: "LEVEL_REQUEST_APPROVE",
        targetType: "Student",
        targetId: request.studentId,
        detail: { requestId: request.id, toLevelId: request.toLevelId }
      });
    } else {
      await prisma.levelChangeRequest.update({
        where: { id: request.id },
        data: {
          status: "REJECTED",
          reviewedBy: adminUserId,
          reviewNote: reviewNote || null,
          reviewedAt: new Date()
        }
      });
      await writeAudit({
        actorId: adminUserId,
        action: "LEVEL_REQUEST_REJECT",
        targetType: "Student",
        targetId: request.studentId,
        detail: { requestId: request.id }
      });
    }

    return ok({ ok: true });
  } catch (e) {
    return handleApiError(e);
  }
}