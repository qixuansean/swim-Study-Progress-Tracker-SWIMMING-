"use client";

import { useEffect, useState } from "react";
import { LevelImage } from "@/components/ui/LevelImage";

export default function AdminLevelRequestsPage() {
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const res = await fetch("/api/admin/level-requests");
    const data = await res.json();
    if (data.ok) setRows(data.data);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function handleAction(id: string, action: "APPROVE" | "REJECT") {
    const reviewNote = window.prompt("审核备注（可留空）") || null;
    const res = await fetch(`/api/admin/level-requests/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, reviewNote })
    });
    const data = await res.json();
    if (data.ok) load();
    else alert(data.error || "操作失败");
  }

  if (loading) return <div className="text-sm text-primary/60">加载中...</div>;

  return (
    <div>
      <h1 className="text-xl sm:text-2xl font-bold text-primary mb-6">升级审核</h1>
      {rows.length === 0 ? (
        <div className="bg-white rounded-xl p-6 shadow-sm text-sm text-primary/60">
          暂无升级申请。
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-breeze text-primary/80">
              <tr>
                <th className="text-left px-4 py-3">学生</th>
                <th className="text-left px-4 py-3">当前</th>
                <th className="text-left px-4 py-3">申请升级到</th>
                <th className="text-left px-4 py-3">说明</th>
                <th className="text-left px-4 py-3">状态</th>
                <th className="text-left px-4 py-3">操作</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-t border-teal/10">
                  <td className="px-4 py-3">{r.student.fullName}</td>
                  <td className="px-4 py-3">
                    {r.student.currentLevel ? (
                      <span className="flex items-center gap-2">
                        <LevelImage
                          src={r.student.currentLevel.imageUrl}
                          alt={r.student.currentLevel.animalName}
                          className="h-7 w-7"
                        />
                        {r.student.currentLevel.animalName}
                      </span>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className="flex items-center gap-2">
                      <LevelImage
                        src={r.toLevel.imageUrl}
                        alt={r.toLevel.animalName}
                        className="h-7 w-7"
                      />
                      {r.toLevel.animalName}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-primary/80">
                    {r.note || "—"}
                  </td>
                  <td className="px-4 py-3">
                    {r.status === "PENDING"
                      ? "待审核"
                      : r.status === "APPROVED"
                      ? "已批准"
                      : "已拒绝"}
                  </td>
                  <td className="px-4 py-3">
                    {r.status === "PENDING" && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleAction(r.id, "APPROVE")}
                          className="text-xs bg-teal hover:bg-teal/80 text-white px-2 py-1 rounded"
                        >
                          批准
                        </button>
                        <button
                          onClick={() => handleAction(r.id, "REJECT")}
                          className="text-xs bg-orange hover:bg-orange/80 text-white px-2 py-1 rounded"
                        >
                          拒绝
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}