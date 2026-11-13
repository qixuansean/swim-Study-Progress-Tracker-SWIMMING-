"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { LevelImage } from "@/components/ui/LevelImage";

export default function LevelEditPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [level, setLevel] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const [animalName, setAnimalName] = useState("");
  const [englishName, setEnglishName] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [stageGoal, setStageGoal] = useState("");
  const [learningGoal, setLearningGoal] = useState("");
  const [upgradeRule, setUpgradeRule] = useState("");
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    fetch(`/api/admin/levels/${params.id}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.ok) {
          const l = d.data;
          setLevel(l);
          setAnimalName(l.animalName);
          setEnglishName(l.englishName);
          setImageUrl(l.imageUrl || "");
          setStageGoal(l.stageGoal);
          setLearningGoal(l.learningGoal || "");
          setUpgradeRule(l.upgradeRule || "");
          setIsActive(l.isActive);
        }
      })
      .catch(() => {});
  }, [params.id]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    const res = await fetch(`/api/admin/levels/${params.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        animalName,
        englishName,
        imageUrl: imageUrl || null,
        stageGoal,
        learningGoal: learningGoal || null,
        upgradeRule: upgradeRule || null,
        isActive
      })
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok || !data.ok) {
      setMessage(data.error || "保存失败");
      return;
    }

    setMessage("保存成功");
    router.refresh();
  }

  if (!level) {
    return <div className="text-sm text-primary/60">加载中...</div>;
  }

  return (
    <div className="max-w-2xl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <h1 className="text-xl sm:text-2xl font-bold text-primary">
          Level {level.order} — {level.animalName}
        </h1>
        <a
          href="/admin/levels"
          className="text-sm text-primary/60 hover:text-teal"
        >
          ← 返回列表
        </a>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl p-6 shadow-sm space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-primary mb-1">
              中文名 *
            </label>
            <input
              value={animalName}
              onChange={(e) => setAnimalName(e.target.value)}
              required
              className="w-full px-3 py-2 border border-teal/40 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-primary mb-1">
              英文名 *
            </label>
            <input
              value={englishName}
              onChange={(e) => setEnglishName(e.target.value)}
              required
              className="w-full px-3 py-2 border border-teal/40 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-primary mb-1">
              等级图片 URL
            </label>
            <input
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              className="w-full px-3 py-2 border border-teal/40 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal"
              placeholder="/animals/level-01-chick.svg"
            />
          </div>
          <div>
            <div className="block text-sm font-medium text-primary mb-1">
              图片预览
            </div>
            <LevelImage
              src={imageUrl}
              alt={animalName || "等级图片"}
              className="h-16 w-16"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-primary mb-1">
            学习阶段定位 *
          </label>
          <input
            value={stageGoal}
            onChange={(e) => setStageGoal(e.target.value)}
            required
            className="w-full px-3 py-2 border border-teal/40 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-primary mb-1">
            详细学习目标
          </label>
          <textarea
            value={learningGoal}
            onChange={(e) => setLearningGoal(e.target.value)}
            rows={3}
            className="w-full px-3 py-2 border border-teal/40 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-primary mb-1">
            升级条件
          </label>
          <textarea
            value={upgradeRule}
            onChange={(e) => setUpgradeRule(e.target.value)}
            rows={3}
            className="w-full px-3 py-2 border border-teal/40 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal"
          />
        </div>

        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="isActive"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="w-4 h-4"
          />
          <label htmlFor="isActive" className="text-sm text-primary">
            启用该等级
          </label>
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
            {loading ? "保存中..." : "保存"}
          </button>
          <a
            href="/admin/levels"
            className="text-sm text-primary/80 hover:text-teal px-4 py-2"
          >
            取消
          </a>
        </div>
      </form>
    </div>
  );
}