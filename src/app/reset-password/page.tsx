"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";

export const dynamic = "force-dynamic";

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-breeze text-sm text-primary/60">
          加载中...
        </div>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setMessage("");
    setError("");

    if (!token) {
      setError("重置链接缺少 token，请重新申请");
      return;
    }

    if (password.length < 6) {
      setError("新密码至少 6 位");
      return;
    }

    if (password !== confirm) {
      setError("两次输入的密码不一致");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password })
      });
      const data = await res.json();

      if (!res.ok || !data.ok) {
        setError(data.error || "重置失败，请重新申请");
        return;
      }

      setDone(true);
      setMessage(data.data?.message || "密码已重置，请使用新密码登录。");
      setPassword("");
      setConfirm("");
    } catch {
      setError("网络异常，请稍后重试");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-breeze to-teal/20 px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
        <h1 className="text-xl sm:text-2xl font-bold text-primary text-center">重置密码</h1>
        <p className="text-sm text-primary/60 mt-2 mb-6 text-center">
          请设置一个新的登录密码。
        </p>

        {done ? (
          <div className="space-y-4">
            <div className="text-sm text-teal bg-teal/10 px-3 py-2 rounded-lg">
              {message}
            </div>
            <Link
              href="/login"
              className="block text-center w-full bg-primary hover:bg-teal text-white font-medium py-2 rounded-lg transition"
            >
              返回登录
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-primary mb-1">
                新密码
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                className="w-full px-3 py-2 border border-teal/40 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal"
                placeholder="至少 6 位"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-primary mb-1">
                确认新密码
              </label>
              <input
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                required
                minLength={6}
                className="w-full px-3 py-2 border border-teal/40 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal"
                placeholder="再次输入"
              />
            </div>

            {!token && (
              <div className="text-sm text-orange bg-orange/10 px-3 py-2 rounded-lg">
                重置链接无效：缺少 token。
              </div>
            )}
            {error && (
              <div className="text-sm text-orange bg-orange/10 px-3 py-2 rounded-lg">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !token}
              className="w-full bg-primary hover:bg-teal disabled:bg-primary/30 text-white font-medium py-2 rounded-lg transition"
            >
              {loading ? "提交中..." : "确认重置"}
            </button>
          </form>
        )}

        {!done && (
          <div className="mt-5 text-center text-sm">
            <Link href="/login" className="text-teal hover:underline">
              返回登录
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
