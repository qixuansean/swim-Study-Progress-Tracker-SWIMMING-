"use client";

import Image from "next/image";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

export const dynamic = "force-dynamic";

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-breeze text-sm text-primary/60">
          加载中...
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
      callbackUrl
    });

    setLoading(false);

    if (res?.error) {
      setError("邮箱或密码错误，或账号已停用");
      return;
    }

    router.push(res?.url || "/");
    router.refresh();
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-breeze to-teal/20 px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-6 sm:p-8">
        <div className="text-center mb-6">
          <Image
            src="/logo.svg"
            alt="游泳教学管理平台"
            width={72}
            height={72}
            unoptimized
            className="h-16 w-16 mx-auto mb-2"
          />
          <h1 className="text-xl sm:text-2xl font-bold text-primary">
            游泳教学管理平台
          </h1>
          <p className="text-sm text-primary/60 mt-1">请登录你的账号</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-primary mb-1">
              邮箱
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-3 py-2 border border-teal/40 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-primary mb-1">
              密码
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-3 py-2 border border-teal/40 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal"
              placeholder="••••••••"
            />
          </div>

          {error && (
            <div className="text-sm text-orange bg-orange/10 px-3 py-2 rounded-lg">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary hover:bg-teal disabled:bg-primary/30 text-white font-medium py-2 rounded-lg transition"
          >
            {loading ? "登录中..." : "登录"}
          </button>
        </form>

        <div className="mt-4 text-center text-sm">
          <Link href="/forgot-password" className="text-teal hover:underline">
            忘记密码？
          </Link>
        </div>
      </div>
    </div>
  );
}