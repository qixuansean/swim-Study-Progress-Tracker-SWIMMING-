"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/teacher/dashboard", label: "教学首页" },
  { href: "/teacher/students", label: "我的学生" },
  { href: "/teacher/lessons", label: "课程记录" },
  { href: "/teacher/batch-lessons", label: "班级一键打卡" },
  { href: "/teacher/settings", label: "账号设置" }
];

export function TeacherNav() {
  const pathname = usePathname();
  const activeHref = items
    .filter(
      (item) =>
        pathname === item.href || pathname.startsWith(item.href + "/")
    )
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;

  return (
    <nav className="space-y-1">
      {items.map((item) => {
        const active = item.href === activeHref;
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
