import { prisma } from "./db";

export class PermissionError extends Error {
  constructor(message = "Forbidden") {
    super(message);
    this.name = "PermissionError";
  }
}

export async function parentOwnsStudent(
  parentUserId: string,
  studentId: string
): Promise<boolean> {
  const parent = await prisma.parent.findUnique({
    where: { userId: parentUserId },
    select: { id: true }
  });
  if (!parent) return false;

  const link = await prisma.parentStudent.findUnique({
    where: {
      parentId_studentId: { parentId: parent.id, studentId }
    }
  });
  return !!link;
}

export async function teacherOwnsStudent(
  teacherUserId: string,
  studentId: string
): Promise<boolean> {
  const teacher = await prisma.teacher.findUnique({
    where: { userId: teacherUserId },
    select: { id: true, minLevelOrder: true, maxLevelOrder: true }
  });
  if (!teacher) return false;

  // 1. 必须有当前有效的分配关系
  const assignment = await prisma.studentTeacherAssignment.findFirst({
    where: { teacherId: teacher.id, studentId, endedAt: null }
  });
  if (!assignment) return false;

  // 2. 如果老师设了范围，学生当前等级必须在范围内
  if (teacher.minLevelOrder !== null || teacher.maxLevelOrder !== null) {
    const student = await prisma.student.findUnique({
      where: { id: studentId },
      select: { currentLevel: { select: { order: true } } }
    });
    const order = student?.currentLevel?.order;
    if (order == null) return false; // 学生没等级，不允许
    if (teacher.minLevelOrder !== null && order < teacher.minLevelOrder) return false;
    if (teacher.maxLevelOrder !== null && order > teacher.maxLevelOrder) return false;
  }

  return true;
}

export async function assertParentOwnsStudent(
  parentUserId: string,
  studentId: string
) {
  const ok = await parentOwnsStudent(parentUserId, studentId);
  if (!ok) throw new PermissionError("家长无权访问该学生");
}

export async function assertTeacherOwnsStudent(
  teacherUserId: string,
  studentId: string
) {
  const ok = await teacherOwnsStudent(teacherUserId, studentId);
  if (!ok) throw new PermissionError("老师无权操作该学生");
}

export function assertAdmin(role: string) {
  if (role !== "ADMIN") throw new PermissionError("需要管理员权限");
}

export function assertTeacher(role: string) {
  if (role !== "TEACHER") throw new PermissionError("需要老师权限");
}

export function assertParent(role: string) {
  if (role !== "PARENT") throw new PermissionError("需要家长权限");
}