"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { LevelImage } from "@/components/ui/LevelImage";

export default function ParentLevelsPage() {
  const params = useParams<{ id: string }>();
  const [history, setHistory] = useState<any[]>([]);

  useEffect(() => {
    fetch(`/api/parent/children/${params.id}/levels`)
      .then((r) => r.json())
      .then((d) => { if (d.ok) setHistory(d.data); })
      .catch(() => {});
  }, [params.id]);

  return (
    <div>
      <h1 className="text-xl sm:text-2xl font-bold text-primary mb-6">等级变化历史</h1>
      {history.length === 0 ? (
        <div className="bg-white rounded-xl p-6 shadow-sm text-sm text-primary/60">
          暂无等级变化记录。
        </div>
      ) : (
        <div className="space-y-3">
          {history.map((h) => (
            <div key={h.id} className="bg-white rounded-xl p-5 shadow-sm">
              <div className="text-xs text-primary/60 mb-2">
                {new Date(h.createdAt).toLocaleString("zh-CN")}
              </div>
              <div className="flex items-center gap-2 text-sm">
                <span className="flex items-center gap-1">
                  <LevelImage
                    src={h.fromLevel?.imageUrl}
                    alt={h.fromLevel?.animalName || "等级图片"}
                    className="h-7 w-7"
                  />
                  {h.fromLevel ? h.fromLevel.animalName : "—"}
                </span>
                <span className="text-primary/40">→</span>
                <span className="font-semibold flex items-center gap-1">
                  <LevelImage
                    src={h.toLevel.imageUrl}
                    alt={h.toLevel.animalName}
                    className="h-7 w-7"
                  />
                  {h.toLevel.animalName}
                </span>
              </div>
              {h.reason && (
                <div className="text-xs text-primary/60 mt-1">{h.reason}</div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}