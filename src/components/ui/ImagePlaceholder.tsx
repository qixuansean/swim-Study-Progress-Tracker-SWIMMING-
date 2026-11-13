export function ImagePlaceholder({ className = "" }: { className?: string }) {
  return (
    <div
      className={`rounded-lg bg-breeze border-2 border-dashed border-teal/40 flex items-center justify-center text-primary/40 text-[10px] text-center leading-tight ${className}`}
    >
      暂时没有图片
    </div>
  );
}
