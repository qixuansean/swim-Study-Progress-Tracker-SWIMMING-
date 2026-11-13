"use client";

import { useState } from "react";
import { Header } from "./Header";

interface AppShellProps {
  userName: string;
  roleLabel: string;
  nav: React.ReactNode;
  children: React.ReactNode;
}

/**
 * 响应式应用外壳：
 * - 普通手机（< md）：顶部汉堡菜单 + 抽屉式侧边栏，内容单列占满宽度。
 * - 折叠屏 / 小折叠展开（md - lg）：常驻侧边栏，内容两列。
 * - iPad / 平板（lg - xl）：常驻侧边栏，内容多列。
 * - 电脑 / 大折叠屏（xl+）：侧边栏 + 居中限宽内容区，信息密度更高。
 */
export function AppShell({ userName, roleLabel, nav, children }: AppShellProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-breeze">
      <Header
        userName={userName}
        roleLabel={roleLabel}
        onMenuClick={() => setMenuOpen((v) => !v)}
      />

      <div className="flex">
        {/* 平板 / 电脑 / 折叠屏展开：常驻侧边栏 */}
        <aside className="hidden md:block w-52 lg:w-64 shrink-0 bg-white border-r border-teal/20 min-h-[calc(100vh-4rem)] p-3 lg:p-4">
          {nav}
        </aside>

        {/* 普通手机 / 折叠屏外屏：抽屉侧边栏 */}
        {menuOpen && (
          <div className="md:hidden fixed inset-0 z-50 flex">
            <div
              className="absolute inset-0 bg-primary/50"
              onClick={() => setMenuOpen(false)}
              aria-hidden
            />
            <aside className="relative z-10 w-64 max-w-[80vw] bg-white h-full p-4 shadow-xl overflow-y-auto">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-semibold text-primary">菜单</span>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  className="text-primary/70 text-xl leading-none px-2"
                  aria-label="关闭菜单"
                >
                  ×
                </button>
              </div>
              <div onClick={() => setMenuOpen(false)}>{nav}</div>
            </aside>
          </div>
        )}

        <main className="flex-1 min-w-0 p-3 sm:p-4 md:p-5 lg:p-6">
          <div className="w-full max-w-7xl mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}