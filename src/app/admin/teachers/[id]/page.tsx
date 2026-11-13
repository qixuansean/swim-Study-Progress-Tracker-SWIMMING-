"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

export default function TeacherDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [teacher, setTeacher] = useState<any>(null);
  const [message, setMessage] = useState("");
  const [minLevel, setMinLevel] = useState("");
  const [maxLevel, setMaxLevel] = useState("");
  const [editingProfile, setEditingProfile] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    fullName: "",
    phone: "",
    bio: ""
  });

  async function load() {
    const res = await fetch(`/api/admin/teachers/${params.id}`);
    const data = await res.json();
    if (data.ok) {
      setTeacher(data.data);
      setMinLevel(data.data.minLevelOrder?.toString() || "");
      setMaxLevel(data.data.maxLevelOrder?.toString() || "");
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.id]);

  function openProfileEdit() {
    setMessage("");
    setProfileForm({
      fullName: teacher.fullName || "",
      phone: teacher.phone || "",
      bio: teacher.bio || ""
    });
    setEditingProfile(true);
  }

  async function saveProfile() {
    setMessage("");
    if (!profileForm.fullName.trim()) {
      setMessage("姓名不能为空");
      return;
    }

    setSavingProfile(true);
    try {
      const res = await fetch(`/api/admin/teachers/${params.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: profileForm.fullName.trim(),
          phone: profileForm.phone.trim() || null,
          bio: profileForm.bio.trim() || null
        })
      });
      const data = await res.json();
      if (!data.ok) {
        setMessage(data.error || "保存失败");
        return;
      }
      setMessage("基本资料已更新");
      setEditingProfile(false);
      load();
      router.refresh();
    } catch {
      setMessage("保存失败，请稍后重试");
    } finally {
      setSavingProfile(false);
    }
  }

  async function saveLevelRange() {
    setMessage("");
    const res = await fetch(`/api/admin/teachers/${params.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        minLevelOrder: minLevel ? Number(minLevel) : null,
        maxLevelOrder: maxLevel ? Number(maxLevel) : null
      })
    });
    const data = await res.json();
    if (!data.ok) { setMessage(data.error || "保存失败"); return; }
    setMessage("等级范围已更新");
    load();
  }

  async function deleteTeacher() {
    if (!confirm("确定删除该老师？此操作不可恢复。")) return;
    const res = await fetch(`/api/admin/teachers/${params.id}`, { method: "DELETE" });
    const data = await res.json();
    if (!data.ok) { alert(data.error || "删除失败"); return; }
    router.push("/admin/teachers");
    router.refresh();
  }

  if (!teacher) return <div className="text-sm text-primary/60">加载中...</div>;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <h1 className="text-xl sm:text-2xl font-bold text-primary">{teacher.fullName}</h1>
        <button onClick={deleteTeacher}
          className="bg-orange hover:bg-orange/80 text-white text-sm px-4 py-2 rounded-lg">
          删除老师
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h2 className="font-semibold text-primary mb-3">基本信息</h2>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-primary/60">邮箱</dt><dd>{teacher.user?.email}</dd></div>
            <div className="flex justify-between"><dt className="text-primary/60">电话</dt><dd>{teacher.phone || "—"}</dd></div>
            <div className="flex justify-between"><dt className="text-primary/60">简介</dt><dd>{teacher.bio || "—"}</dd></div>
          </dl>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h2 className="font-semibold text-primary mb-3">可教等级范围</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-primary/60 mb-1">最低</label>
              <select value={minLevel} onChange={(e) => setMinLevel(e.target.value)}
                className="w-full px-3 py-2 border border-teal/40 rounded-lg text-sm">
                <option value="">不限</option>
                {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>Level {n}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-primary/60 mb-1">最高</label>
              <select value={maxLevel} onChange={(e) => setMaxLevel(e.target.value)}
                className="w-full px-3 py-2 border border-teal/40 rounded-lg text-sm">
                <option value="">不限</option>
                {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>Level {n}</option>
                ))}
              </select>
            </div>
          </div>
          <button onClick={saveLevelRange}
            className="mt-3 bg-primary hover:bg-teal text-white text-sm px-4 py-2 rounded-lg">
            保存范围
          </button>

          <div className="mt-4 pt-4 border-t border-teal/10">
            <button onClick={() => (editingProfile ? setEditingProfile(false) : openProfileEdit())}
              className="bg-breeze text-primary border border-teal/40 hover:border-teal text-sm px-4 py-2 rounded-lg">
              {editingProfile ? "取消编辑" : "编辑基本资料"}
            </button>

            {editingProfile && (
              <div className="mt-4 space-y-3">
                <div>
                  <label className="block text-sm font-medium text-primary mb-1">姓名 *</label>
                  <input
                    value={profileForm.fullName}
                    onChange={(e) => setProfileForm((f) => ({ ...f, fullName: e.target.value }))}
                    className="w-full px-3 py-2 border border-teal/40 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-primary mb-1">电话</label>
                  <input
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm((f) => ({ ...f, phone: e.target.value }))}
                    className="w-full px-3 py-2 border border-teal/40 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-primary mb-1">简介</label>
                  <textarea
                    rows={3}
                    value={profileForm.bio}
                    onChange={(e) => setProfileForm((f) => ({ ...f, bio: e.target.value }))}
                    className="w-full px-3 py-2 border border-teal/40 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal"
                  />
                </div>
                <button
                  type="button"
                  onClick={saveProfile}
                  disabled={savingProfile}
                  className="bg-primary hover:bg-teal disabled:bg-primary/30 text-white text-sm px-5 py-2 rounded-lg"
                >
                  {savingProfile ? "保存中..." : "保存资料"}
                </button>
              </div>
            )}
          </div>

          {message && <div className="mt-2 text-sm text-primary/80">{message}</div>}
        </div>
      </div>

      <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm overflow-x-auto">
        <h2 className="font-semibold text-primary mb-3">课程记录（新到旧）</h2>
        {teacher.lessons?.length ? (
          <table className="w-full min-w-[520px] text-sm">
            <thead className="bg-breeze text-primary/80">
              <tr>
                <th className="text-left px-4 py-2">日期</th>
                <th className="text-left px-4 py-2">学生</th>
                <th className="text-left px-4 py-2">内容</th>
              </tr>
            </thead>
            <tbody>
              {teacher.lessons.map((l: any) => (
                <tr key={l.id} className="border-t border-teal/10">
                  <td className="px-4 py-2 text-xs text-primary/60">{new Date(l.lessonDate).toLocaleDateString("zh-CN")}</td>
                  <td className="px-4 py-2">{l.student.fullName}</td>
                  <td className="px-4 py-2 text-xs text-primary/80">{l.content}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="text-sm text-primary/60">暂无课程记录。</div>
        )}
      </div>
    </div>
  );
}
