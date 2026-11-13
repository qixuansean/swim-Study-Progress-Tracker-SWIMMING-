"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface Level {
  id: string;
  order: number;
  animalName: string;
}

export default function NewStudentPage() {
  const router = useRouter();
  const [levels, setLevels] = useState<Level[]>([]);
  const [fullName, setFullName] = useState("");
  const [nickname, setNickname] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [gender, setGender] = useState("");
  const [currentLevelId, setCurrentLevelId] = useState("");
  const [remainingClasses, setRemainingClasses] = useState("20");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/admin/levels")
      .then((r) => r.json())
      .then((d) => {
        if (d.ok) setLevels(d.data);
      })
      .catch(() => {});
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await fetch("/api/admin/students", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName,
        nickname: nickname || null,
        avatarUrl: avatarUrl || null,
        birthDate: birthDate || null,
        gender: gender || null,
        currentLevelId: currentLevelId || null,
        remainingClasses: remainingClasses ? parseInt(remainingClasses) : 20
      })
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok || !data.ok) {
      setError(data.error || "创建失败");
      return;
    }

    router.push("/admin/students");
    router.refresh();
  }

  return (
    <div className="max-w-xl">
      <h1 className="text-xl sm:text-2xl font-bold text-primary mb-6">新增学生</h1>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl p-6 shadow-sm space-y-4">
        <div>
          <label className="block text-sm font-medium text-primary mb-1">
            姓名 *
          </label>
          <input
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
            className="w-full px-3 py-2 border border-teal/40 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-primary mb-1">
            昵称
          </label>
          <input
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            className="w-full px-3 py-2 border border-teal/40 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-primary mb-1">
            照片路径
          </label>
          <input
            value={avatarUrl}
            onChange={(e) => setAvatarUrl(e.target.value)}
            placeholder="/students/[studentId].jpg"
            className="w-full px-3 py-2 border border-teal/40 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal"
          />
          <p className="text-xs text-primary/50 mt-1">
            照片放在 public/students/，扫脸考勤只从本地读取。
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-primary mb-1">
            出生日期
          </label>
          <input
            type="date"
            value={birthDate}
            onChange={(e) => setBirthDate(e.target.value)}
            className="w-full px-3 py-2 border border-teal/40 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-primary mb-1">
            性别
          </label>
          <select
            value={gender}
            onChange={(e) => setGender(e.target.value)}
            className="w-full px-3 py-2 border border-teal/40 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal"
          >
            <option value="">未指定</option>
            <option value="M">男</option>
            <option value="F">女</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-primary mb-1">
            当前等级
          </label>
          <select
            value={currentLevelId}
            onChange={(e) => setCurrentLevelId(e.target.value)}
            className="w-full px-3 py-2 border border-teal/40 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal"
          >
            <option value="">暂不指定</option>
            {levels.map((lv) => (
              <option key={lv.id} value={lv.id}>
                {lv.animalName}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-primary mb-1">
            初始课时
          </label>
          <input
            type="number"
            min="0"
            max="9999"
            value={remainingClasses}
            onChange={(e) => setRemainingClasses(e.target.value)}
            className="w-full px-3 py-2 border border-teal/40 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal"
          />
        </div>

        {error && (
          <div className="text-sm text-orange bg-orange/10 px-3 py-2 rounded-lg">
            {error}
          </div>
        )}

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={loading}
            className="bg-primary hover:bg-teal disabled:bg-primary/30 text-white text-sm px-5 py-2 rounded-lg transition"
          >
            {loading ? "创建中..." : "创建学生"}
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