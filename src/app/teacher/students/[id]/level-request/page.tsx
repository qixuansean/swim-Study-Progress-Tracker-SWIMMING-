"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { LevelImage } from "@/components/ui/LevelImage";

interface Level {
  id: string;
  order: number;
  animalName: string;
  imageUrl?: string | null;
}

export default function LevelRequestPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [student, setStudent] = useState<any>(null);
  const [levels, setLevels] = useState<Level[]>([]);
  const [toLevelId, setToLevelId] = useState("");
  const [note, setNote] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch(`/api/teacher/students/${params.id}`)
      .then((r) => r.json())
      .then((d) => { if (d.ok) setStudent(d.data); });
    fetch("/api/levels")
      .then((r) => r.json())
      .then((d) => { if (d.ok) setLevels(d.data); });
  }, [params.id]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    const res = await fetch(`/api/teacher/students/${params.id}/level-request`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ toLevelId, note: note || null })
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok || !data.ok) {
      setMessage(data.error || "提交失败");
      return;
    }

    setMessage("已提交，等待管理员审核");
    setTimeout(() => {
      router.push(`/teacher/students/${params.id}`);
    }, 1200);
  }

  if (!student) return <div className="text-sm text-primary/60">加载中...</div>;

  return (
    <div className="max-w-xl">
      <h1 className="text-xl sm:text-2xl font-bold text-primary mb-6">
        提交升级建议 — {student.fullName}
      </h1>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl p-6 shadow-sm space-y-4">
        <div className="text-sm text-primary/80 flex items-center gap-2">
          当前等级：
          <LevelImage
            src={student.currentLevel?.imageUrl}
            alt={student.currentLevel?.animalName || "等级图片"}
            className="h-7 w-7"
          />
          {student.currentLevel ? student.currentLevel.animalName : "未指定"}
        </div>

        <div>
          <label className="block text-sm font-medium text-primary mb-1">
            建议升级到 *
          </label>
          <select
            value={toLevelId}
            onChange={(e) => setToLevelId(e.target.value)}
            required
            className="w-full px-3 py-2 border border-teal/40 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal"
          >
            <option value="">选择目标等级</option>
            {levels
              .filter((l) => l.id !== student.currentLevelId)
              .map((l) => (
                <option key={l.id} value={l.id}>
                  Level {l.order} — {l.animalName}
                </option>
              ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-primary mb-1">
            评估说明
          </label>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
            className="w-full px-3 py-2 border border-teal/40 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal"
            placeholder="说明该学生已达到升级标准的依据"
          />
        </div>

        {message && (
          <div className="text-sm text-primary/80 bg-breeze px-3 py-2 rounded-lg">
            {message}
          </div>
        )}

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={loading}
            className="bg-primary hover:bg-teal disabled:bg-primary/30 text-white text-sm px-5 py-2 rounded-lg transition"
          >
            {loading ? "提交中..." : "提交申请"}
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            className="text-sm text-primary/80 hover:text-teal px-4 py-2"
          >
            取消
          </button>
        </div>
      </form>
    </div>
  );
}