"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/parent/dashboard", label: "孩子学习主页" },
  { href: "/parent/children", label: "我的孩子" },
  { href: "/parent/settings", label: "账号设置" }
];

export function ParentNav() {
  const pathname = usePathname();

  return (
    <nav className="space-y-1">
      {items.map((item) => {
        const active = pathname === item.href || pathname.startsWith(item.href + "/");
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
