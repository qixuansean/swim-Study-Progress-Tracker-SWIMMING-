import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireSession, ok, fail, handleApiError } from "@/lib/api-helpers";
import { assertTeacherOwnsStudent } from "@/lib/permissions";

const schema = z.object({
  toLevelId: z.string().min(1),
  note: z.string().max(500).optional().nullable()
});

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await requireSession();
    const userId = (session.user as any).id;
    await assertTeacherOwnsStudent(userId, params.id);

    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) return fail("参数无效", 400);

    const student = await prisma.student.findUnique({
      where: { id: params.id },
      select: { currentLevelId: true }
    });
    if (!student) return fail("学生不存在", 404);

    if (student.currentLevelId === parsed.data.toLevelId) {
      return fail("目标等级与当前等级相同", 400);
    }

    // 防止重复 pending 申请
    const pending = await prisma.levelChangeRequest.findFirst({
      where: { studentId: params.id, status: "PENDING" }
    });
    if (pending) return fail("该学生已有待审核的升级申请", 400);

    const reqRow = await prisma.levelChangeRequest.create({
      data: {
        studentId: params.id,
        fromLevelId: student.currentLevelId,
        toLevelId: parsed.data.toLevelId,
        requestedBy: userId,
        note: parsed.data.note || null,
        status: "PENDING"
      }
    });

    return ok(reqRow, 201);
  } catch (e) {
    return handleApiError(e);
  }
}