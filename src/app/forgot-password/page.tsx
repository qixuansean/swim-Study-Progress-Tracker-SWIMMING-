"use client";

import Link from "next/link";
import { useState } from "react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setMessage("");
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
      });
      const data = await res.json();

      if (!res.ok || !data.ok) {
        setError(data.error || "提交失败，请稍后重试");
        return;
      }

      setMessage(
        data.data?.message ||
          "如果该邮箱已注册，重置链接已生成，请联系管理员查看服务器终端。"
      );
    } catch {
      setError("网络异常，请稍后重试");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-breeze to-teal/20 px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
        <h1 className="text-xl sm:text-2xl font-bold text-primary text-center">忘记密码</h1>
        <p className="text-sm text-primary/60 mt-2 mb-6 text-center">
          输入注册邮箱，系统会生成一条重置链接。
          <br />
          当前尚未接入邮件服务，链接会打印在服务器终端。
        </p>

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

          {message && (
            <div className="text-sm text-teal bg-teal/10 px-3 py-2 rounded-lg">
              {message}
            </div>
          )}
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
            {loading ? "提交中..." : "生成重置链接"}
          </button>
        </form>

        <div className="mt-5 text-center text-sm">
          <Link href="/login" className="text-teal hover:underline">
            返回登录
          </Link>
        </div>
      </div>
    </div>
  );
}
