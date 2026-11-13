import fs from "node:fs/promises";
import path from "node:path";
import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { requireSession, ok, fail, handleApiError } from "@/lib/api-helpers";
import { assertTeacher, teacherOwnsStudent } from "@/lib/permissions";
import { writeAudit } from "@/lib/audit";
import {
  STUDENT_PHOTO_DIR,
  isPhotoFileName,
  photoBaseName
} from "@/lib/student-photo";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_PHOTO_SIZE = 5 * 1024 * 1024; // 5MB

const MIME_EXTENSION: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp"
};

async function removeStudentPhotos(studentId: string) {
  let entries = [];
  try {
    entries = await fs.readdir(STUDENT_PHOTO_DIR, { withFileTypes: true });
  } catch {
    return;
  }

  for (const entry of entries) {
    if (!entry.isFile() || !isPhotoFileName(entry.name)) continue;
    if (photoBaseName(entry.name) !== studentId) continue;
    await fs
      .unlink(path.join(STUDENT_PHOTO_DIR, entry.name))
      .catch(() => undefined);
  }
}

/**
 * 老师上传学生照片（方便老师直接拍学生照片上传）。
 * 权限：必须是该学生的带班老师。
 */
export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await requireSession();
    assertTeacher((session.user as any).role);
    const userId = (session.user as any).id;

    const owns = await teacherOwnsStudent(userId, params.id);
    if (!owns) return fail("无权为该学生上传照片", 403);

    const student = await prisma.student.findUnique({
      where: { id: params.id },
      select: { id: true, fullName: true }
    });
    if (!student) return fail("学生不存在", 404);

    const form = await req.formData();
    const file = form.get("file");

    if (
      !file ||
      typeof file === "string" ||
      typeof (file as File).arrayBuffer !== "function"
    ) {
      return fail("请选择要上传的照片", 400);
    }

    const upload = file as File;

    let extension = MIME_EXTENSION[upload.type?.toLowerCase() || ""];
    if (!extension) {
      const fromName = path.extname(upload.name || "").toLowerCase();
      if (isPhotoFileName(`photo${fromName}`)) extension = fromName;
    }
    if (!extension) {
      return fail("只支持 JPG、PNG 或 WEBP 格式的照片", 400);
    }

    if (upload.size > MAX_PHOTO_SIZE) {
      return fail("照片不能超过 5MB", 400);
    }

    const buffer = Buffer.from(await upload.arrayBuffer());
    if (buffer.length === 0) {
      return fail("照片内容为空，请重新选择", 400);
    }

    await fs.mkdir(STUDENT_PHOTO_DIR, { recursive: true });

    // 同一学生只保留一张照片
    await removeStudentPhotos(student.id);

    const fileName = `${student.id}${extension}`;
    await fs.writeFile(path.join(STUDENT_PHOTO_DIR, fileName), buffer);

    const avatarUrl = `/students/${fileName}`;
    await prisma.student.update({
      where: { id: student.id },
      data: { avatarUrl }
    });

    await writeAudit({
      actorId: userId,
      action: "STUDENT_UPDATE",
      targetType: "Student",
      targetId: student.id,
      detail: {
        action: "PHOTO_UPLOAD",
        fileName,
        avatarUrl,
        size: buffer.length,
        actor: "TEACHER"
      }
    });

    return ok({ fileName, avatarUrl, size: buffer.length });
  } catch (e) {
    return handleApiError(e);
  }
}

/** 删除该学生在 public/students/ 下的照片，并清空 avatarUrl。 */
export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await requireSession();
    assertTeacher((session.user as any).role);
    const userId = (session.user as any).id;

    const owns = await teacherOwnsStudent(userId, params.id);
    if (!owns) return fail("无权删除该学生的照片", 403);

    const student = await prisma.student.findUnique({
      where: { id: params.id },
      select: { id: true }
    });
    if (!student) return fail("学生不存在", 404);

    await removeStudentPhotos(student.id);
    await prisma.student.update({
      where: { id: student.id },
      data: { avatarUrl: null }
    });

    await writeAudit({
      actorId: userId,
      action: "STUDENT_UPDATE",
      targetType: "Student",
      targetId: student.id,
      detail: { action: "PHOTO_DELETE", actor: "TEACHER" }
    });

    return ok({ avatarUrl: null });
  } catch (e) {
    return handleApiError(e);
  }
}