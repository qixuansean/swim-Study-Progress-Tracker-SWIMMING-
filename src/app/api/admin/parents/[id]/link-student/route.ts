import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireSession, ok, fail, handleApiError } from "@/lib/api-helpers";
import { assertAdmin } from "@/lib/permissions";
import { writeAudit } from "@/lib/audit";

const linkSchema = z.object({
  studentId: z.string().min(1)
});

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await requireSession();
    assertAdmin((session.user as any).role);

    const body = await req.json();
    const parsed = linkSchema.safeParse(body);
    if (!parsed.success) return fail("参数无效", 400);

    const link = await prisma.parentStudent.upsert({
      where: {
        parentId_studentId: {
          parentId: params.id,
          studentId: parsed.data.studentId
        }
      },
      update: {},
      create: {
        parentId: params.id,
        studentId: parsed.data.studentId
      }
    });

    await writeAudit({
      actorId: (session.user as any).id,
      action: "PARENT_LINK",
      targetType: "Parent",
      targetId: params.id,
      detail: { studentId: parsed.data.studentId }
    });

    return ok(link, 201);
  } catch (e) {
    return handleApiError(e);
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await requireSession();
    assertAdmin((session.user as any).role);

    const { searchParams } = new URL(req.url);
    const studentId = searchParams.get("studentId");
    if (!studentId) return fail("缺少 studentId", 400);

    await prisma.parentStudent.delete({
      where: {
        parentId_studentId: {
          parentId: params.id,
          studentId
        }
      }
    });

    await writeAudit({
      actorId: (session.user as any).id,
      action: "PARENT_UNLINK",
      targetType: "Parent",
      targetId: params.id,
      detail: { studentId }
    });

    return ok({ deleted: true });
  } catch (e) {
    return handleApiError(e);
  }
}