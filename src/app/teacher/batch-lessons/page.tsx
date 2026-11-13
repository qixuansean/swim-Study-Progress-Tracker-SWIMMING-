"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LevelImage } from "@/components/ui/LevelImage";
import { StudentAvatar } from "@/components/ui/StudentAvatar";

export default function BatchLessonsPage() {
  const router = useRouter();
  const [students, setStudents] = useState<any[]>([]);
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);
  const [lessonDate, setLessonDate] = useState(new Date().toISOString().slice(0, 10));
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [content, setContent] = useState("");
  const [teacherComment, setTeacherComment] = useState("");
  const [nextGoal, setNextGoal] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("/api/teacher/students")
      .then((r) => r.json())
      .then((d) => {
        if (d.ok) {
          setStudents(d.data);
          // 默认全选
          setSelectedStudentIds(d.data.map((s: any) => s.id));
        }
      })
      .catch(() => {});
  }, []);

  function toggleStudent(id: string) {
    setSelectedStudentIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function toggleAll() {
    if (selectedStudentIds.length === students.length) {
      setSelectedStudentIds([]);
    } else {
      setSelectedStudentIds(students.map((s) => s.id));
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");

    if (selectedStudentIds.length === 0) {
      setMessage("请至少勾选一名班级学员");
      return;
    }
    if (!content.trim()) {
      setMessage("请输入上课内容");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/teacher/batch-lessons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentIds: selectedStudentIds,
          lessonDate,
          startTime: startTime || null,
          endTime: endTime || null,
          content: content.trim(),
          teacherComment: teacherComment.trim() || null,
          nextGoal: nextGoal.trim() || null
        })
      });

      const data = await res.json();
      setLoading(false);

      if (!res.ok || !data.ok) {
        setMessage(data.error || "批量打卡失败");
        return;
      }

      setMessage(`🎉 成功为 ${data.data.count} 名学员完成批量消课打卡！`);
      setTimeout(() => {
        router.push("/teacher/lessons");
      }, 1500);
    } catch {
      setLoading(false);
      setMessage("提交失败，请稍后重试");
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-primary">班级一键打卡</h1>
          <p className="text-xs sm:text-sm text-primary/60 mt-1">
            小班课/团课专属：勾选到课学员，快速生成消课打卡记录（自动扣减 1 课时）
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* 选择学员 */}
        <div className="bg-white rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-teal/10 pb-3">
            <h2 className="font-semibold text-primary text-base">
              选择到课学员 ({selectedStudentIds.length}/{students.length})
            </h2>
            <button
              type="button"
              onClick={toggleAll}
              className="text-xs text-teal hover:underline font-medium"
            >
              {selectedStudentIds.length === students.length ? "取消全选" : "一键全选"}
            </button>
          </div>

          {students.length === 0 ? (
            <div className="text-sm text-primary/60 py-4">暂无名下学生</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {students.map((s) => {
                const checked = selectedStudentIds.includes(s.id);
                const isLow = s.remainingClasses <= 3;
                return (
                  <div
                    key={s.id}
                    onClick={() => toggleStudent(s.id)}
                    className={`cursor-pointer flex items-center justify-between p-3 rounded-xl border transition ${
                      checked
                        ? "border-teal bg-breeze/50 shadow-sm"
                        : "border-teal/20 bg-white opacity-60"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => {}}
                        className="h-4 w-4 text-teal rounded border-teal/40 focus:ring-teal"
                      />
                      <StudentAvatar
                        src={s.avatarUrl}
                        alt={s.fullName}
                        className="w-10 h-10 shrink-0"
                      />
                      <div>
                        <div className="text-sm font-medium text-primary flex items-center gap-1.5">
                          {s.fullName}
                          {s.currentLevel && (
                            <LevelImage
                              src={s.currentLevel.imageUrl}
                              alt={s.currentLevel.animalName}
                              className="h-4 w-4"
                            />
                          )}
                        </div>
                        <div className="text-xs text-primary/60 mt-0.5">
                          剩余：
                          <span className={isLow ? "text-orange font-semibold" : ""}>
                            {s.remainingClasses} 课时
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* 上课表单详情 */}
        <div className="bg-white rounded-xl p-5 shadow-sm space-y-4">
          <h2 className="font-semibold text-primary text-base border-b border-teal/10 pb-3">
            课程统一信息
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-sm font-medium text-primary mb-1">上课日期 *</label>
              <input
                type="date"
                value={lessonDate}
                onChange={(e) => setLessonDate(e.target.value)}
                required
                className="w-full px-3 py-2 border border-teal/40 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-primary mb-1">开始时间</label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full px-3 py-2 border border-teal/40 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-primary mb-1">结束时间</label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full px-3 py-2 border border-teal/40 rounded-lg text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-primary mb-1">统一上课内容 *</label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="例如：自由泳划手配合呼吸训练、浮板打腿 100 米练习"
              required
              rows={2}
              className="w-full px-3 py-2 border border-teal/40 rounded-lg text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-primary mb-1">统一老师评语（可选）</label>
            <textarea
              value={teacherComment}
              onChange={(e) => setTeacherComment(e.target.value)}
              placeholder="例如：今天全班动作都很标准，集体表现很棒！"
              rows={2}
              className="w-full px-3 py-2 border border-teal/40 rounded-lg text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-primary mb-1">下次目标（可选）</label>
            <input
              value={nextGoal}
              onChange={(e) => setNextGoal(e.target.value)}
              placeholder="例如：强化仰泳蹬腿"
              className="w-full px-3 py-2 border border-teal/40 rounded-lg text-sm"
            />
          </div>

          {message && (
            <div className="text-sm font-medium text-primary bg-breeze border border-teal/30 px-4 py-3 rounded-lg">
              {message}
            </div>
          )}

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading || selectedStudentIds.length === 0}
              className="w-full sm:w-auto bg-primary hover:bg-teal disabled:bg-primary/30 text-white font-medium text-sm px-6 py-2.5 rounded-lg transition shadow-sm"
            >
              {loading
                ? "正在批量消课中..."
                : `一键完成消课打卡 (${selectedStudentIds.length} 人)`}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
