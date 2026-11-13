"use client";

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="bg-primary hover:bg-teal text-white text-sm px-4 py-2 rounded-lg print:hidden"
    >
      打印 / 保存为 PDF
    </button>
  );
}