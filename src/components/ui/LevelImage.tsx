import Image from "next/image";
import { ImagePlaceholder } from "./ImagePlaceholder";

interface LevelImageProps {
  src?: string | null;
  alt: string;
  className?: string;
}

/** 等级图标统一读取 Level.imageUrl，不显示 emoji。 */
export function LevelImage({ src, alt, className = "h-10 w-10" }: LevelImageProps) {
  if (!src) {
    return <ImagePlaceholder className={className} />;
  }

  return (
    <Image
      src={src}
      alt={alt}
      width={160}
      height={160}
      unoptimized
      className={`object-contain ${className}`}
    />
  );
}
