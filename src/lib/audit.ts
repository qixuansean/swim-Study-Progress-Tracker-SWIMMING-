import { prisma } from "./db";

type AuditAction =
  | "LEVEL_CHANGE"
  | "TEACHER_REASSIGN"
  | "TEACHER_UPDATE"
  | "LESSON_EDIT"
  | "ACCOUNT_DISABLE"
  | "STUDENT_CREATE"
  | "STUDENT_UPDATE"
  | "STUDENT_DISABLE"
  | "PARENT_LINK"
  | "PARENT_UNLINK"
  | "PARENT_UPDATE"
  | "LEVEL_REQUEST_APPROVE"
  | "LEVEL_REQUEST_REJECT";

interface WriteAuditParams {
  actorId: string;
  action: AuditAction;
  targetType: string;
  targetId: string;
  detail?: unknown;
}

export async function writeAudit({
  actorId,
  action,
  targetType,
  targetId,
  detail
}: WriteAuditParams) {
  await prisma.auditLog.create({
    data: {
      actorId,
      action,
      targetType,
      targetId,
      detail: detail === undefined ? undefined : JSON.stringify(detail)
    }
  });
}