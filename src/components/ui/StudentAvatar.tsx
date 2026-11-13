import Image from "next/image";
import { ImagePlaceholder } from "./ImagePlaceholder";

interface StudentAvatarProps {
  src?: string | null;
  alt: string;
  className?: string;
}

/** 学生头像统一读取 Student.avatarUrl，无图时显示占位块。 */
export function StudentAvatar({
  src,
  alt,
  className = "w-16 h-16"
}: StudentAvatarProps) {
  if (!src) {
    return <ImagePlaceholder className={`rounded-full ${className}`} />;
  }

  return (
    <Image
      src={src}
      alt={alt}
      width={200}
      height={200}
      unoptimized
      className={`rounded-full object-cover border-2 border-teal ${className}`}
    />
  );
}
