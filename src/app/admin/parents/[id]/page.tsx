"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

interface Student {
  id: string;
  fullName: string;
}

export default function ParentDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [parent, setParent] = useState<any>(null);
  const [allStudents, setAllStudents] = useState<Student[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [message, setMessage] = useState("");
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editForm, setEditForm] = useState({ fullName: "", phone: "" });

  async function load() {
    const [pRes, sRes] = await Promise.all([
      fetch(`/api/admin/parents/${params.id}`).then((r) => r.json()),
      fetch(`/api/admin/students`).then((r) => r.json())
    ]);
    if (pRes.ok) setParent(pRes.data);
    if (sRes.ok) setAllStudents(sRes.data);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.id]);

  function openEdit() {
    setMessage("");
    setEditForm({
      fullName: parent.fullName || "",
      phone: parent.phone || ""
    });
    setEditing(true);
  }

  async function saveParent() {
    setMessage("");
    if (!editForm.fullName.trim()) {
      setMessage("姓名不能为空");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(`/api/admin/parents/${params.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: editForm.fullName.trim(),
          phone: editForm.phone.trim() || null
        })
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setMessage(data.error || "保存失败");
        return;
      }
      setMessage("资料已保存");
      setEditing(false);
      load();
      router.refresh();
    } catch {
      setMessage("保存失败，请稍后重试");
    } finally {
      setSaving(false);
    }
  }

  async function linkStudent() {
    if (!selectedStudentId) return;
    setMessage("");
    const res = await fetch(`/api/admin/parents/${params.id}/link-student`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ studentId: selectedStudentId })
    });
    const data = await res.json();
    if (!res.ok || !data.ok) { setMessage(data.error || "关联失败"); return; }
    setMessage("关联成功");
    setSelectedStudentId("");
    load();
  }

  async function unlinkStudent(studentId: string) {
    setMessage("");
    const res = await fetch(
      `/api/admin/parents/${params.id}/link-student?studentId=${studentId}`,
      { method: "DELETE" }
    );
    const data = await res.json();
    if (!res.ok || !data.ok) { setMessage(data.error || "解除失败"); return; }
    setMessage("已解除关联");
    load();
  }

  async function deleteParent() {
    if (!confirm("确定删除该家长？此操作不可恢复。")) return;
    const res = await fetch(`/api/admin/parents/${params.id}`, { method: "DELETE" });
    const data = await res.json();
    if (!data.ok) { alert(data.error || "删除失败"); return; }
    router.push("/admin/parents");
    router.refresh();
  }

  if (!parent) return <div className="text-sm text-primary/60">加载中...</div>;

  const linkedIds = new Set(parent.children?.map((c: any) => c.student.id) || []);
  const availableStudents = allStudents.filter((s) => !linkedIds.has(s.id));

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <h1 className="text-xl sm:text-2xl font-bold text-primary">{parent.fullName}</h1>
        <button onClick={deleteParent}
          className="bg-orange hover:bg-orange/80 text-white text-sm px-4 py-2 rounded-lg">
          删除家长
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-primary">基本信息</h2>
            <button
              onClick={() => (editing ? setEditing(false) : openEdit())}
              className="bg-breeze text-primary border border-teal/40 hover:border-teal text-xs px-3 py-1.5 rounded-lg"
            >
              {editing ? "取消编辑" : "编辑资料"}
            </button>
          </div>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-primary/60">邮箱</dt><dd>{parent.user?.email}</dd></div>
            <div className="flex justify-between"><dt className="text-primary/60">电话</dt><dd>{parent.phone || "—"}</dd></div>
          </dl>

          {editing && (
            <div className="mt-4 pt-4 border-t border-teal/10 space-y-3">
              <div>
                <label className="block text-sm font-medium text-primary mb-1">姓名 *</label>
                <input
                  value={editForm.fullName}
                  onChange={(e) => setEditForm((f) => ({ ...f, fullName: e.target.value }))}
                  className="w-full px-3 py-2 border border-teal/40 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-primary mb-1">电话</label>
                <input
                  value={editForm.phone}
                  onChange={(e) => setEditForm((f) => ({ ...f, phone: e.target.value }))}
                  className="w-full px-3 py-2 border border-teal/40 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal"
                />
              </div>
              <button
                type="button"
                onClick={saveParent}
                disabled={saving}
                className="bg-primary hover:bg-teal disabled:bg-primary/30 text-white text-sm px-5 py-2 rounded-lg"
              >
                {saving ? "保存中..." : "保存修改"}
              </button>
            </div>
          )}
          {message && !editing && <div className="mt-3 text-sm text-primary/80">{message}</div>}
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h2 className="font-semibold text-primary mb-3">关联孩子</h2>
          <div className="flex gap-2 mb-4">
            <select value={selectedStudentId} onChange={(e) => setSelectedStudentId(e.target.value)}
              className="flex-1 px-3 py-2 border border-teal/40 rounded-lg text-sm">
              <option value="">选择学生</option>
              {availableStudents.map((s) => (
                <option key={s.id} value={s.id}>{s.fullName}</option>
              ))}
            </select>
            <button onClick={linkStudent}
              className="bg-primary hover:bg-teal text-white text-sm px-4 py-2 rounded-lg">
              关联
            </button>
          </div>
          {message && !editing && <div className="text-sm text-primary/80 mb-3">{message}</div>}
          <ul className="space-y-2">
            {parent.children?.length ? (
              parent.children.map((c: any) => (
                <li key={c.student.id} className="flex items-center justify-between text-sm border-b border-teal/10 pb-2 last:border-0">
                  <span>{c.student.fullName}</span>
                  <button onClick={() => unlinkStudent(c.student.id)}
                    className="text-xs text-orange hover:text-orange/80">解除</button>
                </li>
              ))
            ) : (
              <li className="text-sm text-primary/60">还没有关联孩子</li>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}
