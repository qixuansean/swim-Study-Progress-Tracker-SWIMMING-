"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function NewTeacherPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [bio, setBio] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [minLevelOrder, setMinLevelOrder] = useState("");
  const [maxLevelOrder, setMaxLevelOrder] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await fetch("/api/admin/teachers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email,
        password,
        fullName,
        phone: phone || null,
        bio: bio || null
      })
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok || !data.ok) {
      setError(data.error || "创建失败");
      return;
    }

    router.push("/admin/teachers");
    router.refresh();
  }

  return (
    <div className="max-w-xl">
      <h1 className="text-xl sm:text-2xl font-bold text-primary mb-6">创建老师</h1>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl p-6 shadow-sm space-y-4">
        <div>
          <label className="block text-sm font-medium text-primary mb-1">姓名 *</label>
          <input value={fullName} onChange={(e) => setFullName(e.target.value)} required
            className="w-full px-3 py-2 border border-teal/40 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal" />
        </div>

        <div>
          <label className="block text-sm font-medium text-primary mb-1">邮箱 *</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
            className="w-full px-3 py-2 border border-teal/40 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal" />
        </div>

        <div>
          <label className="block text-sm font-medium text-primary mb-1">初始密码 *</label>
          <input type="text" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6}
            className="w-full px-3 py-2 border border-teal/40 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal"
            placeholder="至少 6 位" />
        </div>

        <div>
          <label className="block text-sm font-medium text-primary mb-1">电话</label>
          <input value={phone} onChange={(e) => setPhone(e.target.value)}
            className="w-full px-3 py-2 border border-teal/40 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal" />
        </div>

        <div>
          <label className="block text-sm font-medium text-primary mb-1">简介</label>
          <textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={3}
            className="w-full px-3 py-2 border border-teal/40 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
                <label className="block text-sm font-medium text-primary mb-1">
                可教最低等级
                </label>
                <select
                value={minLevelOrder}
                onChange={(e) => setMinLevelOrder(e.target.value)}
                className="w-full px-3 py-2 border border-teal/40 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal"
                >
                <option value="">不限</option>
                {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>Level {n}</option>
                ))}
                </select>
            </div>
            <div>
                <label className="block text-sm font-medium text-primary mb-1">
                可教最高等级
                </label>
                <select
                value={maxLevelOrder}
                onChange={(e) => setMaxLevelOrder(e.target.value)}
                className="w-full px-3 py-2 border border-teal/40 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal"
                >
                <option value="">不限</option>
                {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>Level {n}</option>
                ))}
                </select>
            </div>
            </div>

        {error && (
          <div className="text-sm text-orange bg-orange/10 px-3 py-2 rounded-lg">{error}</div>
        )}

        <div className="flex gap-3">
          <button type="submit" disabled={loading}
            className="bg-primary hover:bg-teal disabled:bg-primary/30 text-white text-sm px-5 py-2 rounded-lg transition">
            {loading ? "创建中..." : "创建老师"}
          </button>
          <button type="button" onClick={() => router.back()}
            className="text-sm text-primary/80 hover:text-teal px-4 py-2">
            取消
          </button>
        </div>
      </form>
    </div>
  );
}