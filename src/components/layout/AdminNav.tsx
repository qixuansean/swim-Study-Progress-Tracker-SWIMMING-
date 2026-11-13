"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/admin/dashboard", label: "总览" },
  { href: "/admin/students", label: "学生管理" },
  { href: "/admin/teachers", label: "老师管理" },
  { href: "/admin/parents", label: "家长管理" },
  { href: "/admin/levels", label: "等级管理" },
  { href: "/admin/lessons", label: "课程记录" },
  { href: "/admin/level-requests", label: "升级审核" },
  { href: "/admin/audit-logs", label: "审计日志" },
  { href: "/admin/settings", label: "平台设置" }
];

export function AdminNav() {
  const pathname = usePathname();

  return (
    <nav className="space-y-1">
      {items.map((item) => {
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition ${
              active
                ? "bg-primary text-white"
                : "text-primary/80 hover:bg-breeze hover:text-primary"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                active ? "bg-teal" : "bg-teal/50"
              }`}
            />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
