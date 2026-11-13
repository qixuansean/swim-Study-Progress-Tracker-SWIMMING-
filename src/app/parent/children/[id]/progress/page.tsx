"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { LevelImage } from "@/components/ui/LevelImage";

const statusLabels: Record<string, string> = {
  NOT_STARTED: "未开始",
  LEARNING: "学习中",
  MASTERED: "已掌握"
};

const statusColors: Record<string, string> = {
  NOT_STARTED: "bg-breeze text-primary/80",
  LEARNING: "bg-teal/10 text-teal",
  MASTERED: "bg-teal/20 text-primary"
};

export default function ParentProgressPage() {
  const params = useParams<{ id: string }>();
  const [progress, setProgress] = useState<any[]>([]);

  useEffect(() => {
    fetch(`/api/parent/children/${params.id}/progress`)
      .then((r) => r.json())
      .then((d) => { if (d.ok) setProgress(d.data); })
      .catch(() => {});
  }, [params.id]);

  return (
    <div>
      <h1 className="text-xl sm:text-2xl font-bold text-primary mb-6">学习进度</h1>
      {progress.length === 0 ? (
        <div className="bg-white rounded-xl p-6 shadow-sm text-sm text-primary/60">
          暂无技能记录。
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm overflow-x-auto">
          <table className="w-full min-w-[520px] text-sm">
            <thead className="bg-breeze text-primary/80">
              <tr>
                <th className="text-left px-4 py-3">技能</th>
                <th className="text-left px-4 py-3">所属等级</th>
                <th className="text-left px-4 py-3">状态</th>
              </tr>
            </thead>
            <tbody>
              {progress.map((p) => (
                <tr key={p.id} className="border-t border-teal/10">
                  <td className="px-4 py-3">{p.skill.name}</td>
                  <td className="px-4 py-3 text-primary/60">
                    <span className="flex items-center gap-2">
                      <LevelImage
                        src={p.skill.level.imageUrl}
                        alt={p.skill.level.animalName}
                        className="h-7 w-7"
                      />
                      {p.skill.level.animalName}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded text-xs ${statusColors[p.status] || ""}`}>
                      {statusLabels[p.status] || p.status}
                    </span>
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