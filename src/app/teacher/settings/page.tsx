"use client";

import { useEffect, useState } from "react";

export default function TeacherSettingsPage() {
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [bio, setBio] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/teacher/me")
      .then((r) => r.json())
      .then((d) => {
        if (d.ok) {
          setEmail(d.data.email);
          setFullName(d.data.fullName);
          setPhone(d.data.phone || "");
          setBio(d.data.bio || "");
        }
      });
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    const res = await fetch("/api/teacher/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName,
        phone: phone || null,
        bio: bio || null,
        newPassword: newPassword || undefined
      })
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok || !data.ok) {
      setMessage(data.error || "保存失败");
      return;
    }

    setMessage("保存成功");
    setNewPassword("");
  }

  return (
    <div className="max-w-xl">
      <h1 className="text-xl sm:text-2xl font-bold text-primary mb-6">账号设置</h1>
      <form onSubmit={handleSubmit} className="bg-white rounded-xl p-6 shadow-sm space-y-4">
        <div>
          <label className="block text-sm font-medium text-primary mb-1">邮箱（不可修改）</label>
          <input value={email} disabled
            className="w-full px-3 py-2 border border-teal/20 rounded-lg bg-breeze text-primary/60 text-sm" />
        </div>

        <div>
          <label className="block text-sm font-medium text-primary mb-1">姓名 *</label>
          <input value={fullName} onChange={(e) => setFullName(e.target.value)} required
            className="w-full px-3 py-2 border border-teal/40 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal" />
        </div>

        <div>
          <label className="block text-sm font-medium text-primary mb-1">电话</label>
          <input value={phone} onChange={(e) => setPhone(e.target.value)}
            className="w-full px-3 py-2 border border-teal/40 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal" />
        </div>

        <div>
          <label className="block text-sm font-medium text-primary mb-1">简介</label>
          <textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={3}
            className="w-full px-3 py-2 border border-teal/40 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal" />
        </div>

        <div>
          <label className="block text-sm font-medium text-primary mb-1">新密码（留空不修改）</label>
          <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)}
            minLength={6} placeholder="至少 6 位"
            className="w-full px-3 py-2 border border-teal/40 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal" />
        </div>

        {message && (
          <div className="text-sm text-primary/80 bg-breeze px-3 py-2 rounded-lg">{message}</div>
        )}

        <button type="submit" disabled={loading}
          className="bg-primary hover:bg-teal disabled:bg-primary/30 text-white text-sm px-5 py-2 rounded-lg transition">
          {loading ? "保存中..." : "保存"}
        </button>
      </form>
    </div>
  );
}