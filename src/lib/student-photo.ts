import path from "node:path";

/**
 * 学生照片目录。
 *
 * 管理员上传头像时会保存到该目录，并同步更新 Student.avatarUrl。
 * 这里只负责文件路径与扩展名判断，不再包含人脸识别逻辑。
 */
export const STUDENT_PHOTO_DIR = path.join(process.cwd(), "public", "students");

/** 允许的照片后缀。 */
export const PHOTO_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp"] as const;

export function isPhotoFileName(fileName: string) {
  const extension = path.extname(fileName).toLowerCase();
  return (PHOTO_EXTENSIONS as readonly string[]).includes(extension);
}

export function photoBaseName(fileName: string) {
  const extension = path.extname(fileName);
  return extension ? fileName.slice(0, -extension.length) : fileName;
}
