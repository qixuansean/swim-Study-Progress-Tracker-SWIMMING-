"use client";

import Image from "next/image";
import { signOut } from "next-auth/react";

interface HeaderProps {
  userName: string;
  roleLabel: string;
  onMenuClick?: () => void;
}

export function Header({ userName, roleLabel, onMenuClick }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 h-14 md:h-16 bg-primary border-b border-teal/30 flex items-center justify-between px-3 sm:px-4 md:px-6">
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        {onMenuClick && (
          <button
            type="button"
            onClick={onMenuClick}
            className="md:hidden text-white text-2xl leading-none px-2 py-1 rounded hover:bg-white/10"
            aria-label="打开菜单"
          >
            ☰
          </button>
        )}
        <Image
          src="/logo.svg"
          alt="游泳教学管理平台"
          width={40}
          height={40}
          unoptimized
          className="h-8 w-8 md:h-10 md:w-10 shrink-0"
        />
        <div className="min-w-0">
          <div className="text-xs sm:text-sm font-semibold text-white truncate">
            游泳教学管理平台
          </div>
          <div className="text-[10px] sm:text-xs text-teal truncate">{roleLabel}</div>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-4 shrink-0">
        <span className="hidden sm:inline text-sm text-breeze/90 max-w-[12rem] truncate">
          {userName}
        </span>
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="text-xs sm:text-sm text-breeze/70 hover:text-teal transition whitespace-nowrap"
        >
          退出登录
        </button>
      </div>
    </header>
  );
}