import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "游泳教学管理平台",
  description: "Swimming Learning Management System"
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}