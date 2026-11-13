"use client";

import { useEffect, useMemo, useState } from "react";
import { LevelImage } from "@/components/ui/LevelImage";
import { ATTENDANCE_OPTIONS } from "@/lib/attendance";

type SkillRow = {
  id: string;
  name: string;
  status: string;
};

export default function TeacherLessonsPage() {
  const [lessons, setLessons] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [showStudentPicker, setShowStudentPicker] = useState(false);
  const [studentQuery, setStudentQuery] = useState("");
  const [message, setMessage] = useState("");
  const [savingAttendance, setSavingAttendance] = useState<string | null>(null);

  const [studentId, setStudentId] = useState("");
  const [studentName, setStudentName] = useState("");
  const [studentLevelName, setStudentLevelName] = useState("");
  const [remainingClasses, setRemainingClasses] = useState<number | null>(null);
  const [skills, setSkills] = useState<SkillRow[]>([]);
  const [skillDraft, setSkillDraft] = useState<Record<string, string>>({});
  const [loadingSkills, setLoadingSkills] = useState(false);

  const [lessonDate, setLessonDate] = useState(new Date().toISOString().slice(0, 10));
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [content, setContent] = useState("");
  const [incidentNote, setIncidentNote] = useState("");
  const [teacherComment, setTeacherComment] = useState("");
  const [nextGoal, setNextGoal] = useState("");
  const [attendance, setAttendance] = useState("PRESENT");

  async function load() {
    const [lRes, sRes] = await Promise.all([
      fetch("/api/teacher/lessons").then((r) => r.json()),
      fetch("/api/teacher/students").then((r) => r.json())
    ]);
    if (lRes.ok) setLessons(lRes.data);
    if (sRes.ok) setStudents(sRes.data);
  }

  useEffect(() => { load(); }, []);

  async function selectStudent(id: string, name: string) {
    setStudentId(id);
    setStudentName(name);
    setShowStudentPicker(false);
    setStudentQuery("");
    setSkills([]);
    setSkillDraft({});
    setStudentLevelName("");
    setRemainingClasses(null);
    setLoadingSkills(true);

    try {
      const res = await fetch(`/api/teacher/students/${id}`).then((r) => r.json());
      if (res.ok) {
        const level = res.data.currentLevel;
        setStudentLevelName(level?.animalName || "");
        setRemainingClasses(
          typeof res.data.remainingClasses === "number" ? res.data.remainingClasses : null
        );
        const levelSkills: SkillRow[] = (level?.skills || []).map((s: any) => ({
          id: s.id,
          name: s.name,
          status: "NOT_STARTED"
        }));
        const progressMap: Record<string, string> = {};
        (res.data.skillProgress || []).forEach((p: any) => {
          progressMap[p.skillId] = p.status;
        });
        const merged = levelSkills.map((s) => ({
          ...s,
          status: progressMap[s.id] || "NOT_STARTED"
        }));
        setSkills(merged);
        const draft: Record<string, string> = {};
        merged.forEach((s) => { draft[s.id] = s.status; });
        setSkillDraft(draft);
      }
    } catch {
      // 忽略：技能加载失败不影响课程记录保存
    } finally {
      setLoadingSkills(false);
    }
  }

  async function handleAttendanceChange(id: string, attendance: string) {
    const previous = lessons;
    setMessage("");
    setSavingAttendance(id);
    setLessons((rows) =>
      rows.map((row) => (row.id === id ? { ...row, attendance } : row))
    );

    try {
      const res = await fetch(`/api/teacher/lessons/${id}/attendance`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ attendance })
      });
      const data = await res.json();

      if (!res.ok || !data.ok) {
        setLessons(previous);
        setMessage(data.error || "考勤保存失败");
        return;
      }

      setMessage(
        typeof data.data?.remainingClasses === "number"
          ? `考勤已更新，剩余课时 ${data.data.remainingClasses}`
          : "考勤已更新"
      );
    } catch {
      setLessons(previous);
      setMessage("考勤保存失败");
    } finally {
      setSavingAttendance(null);
    }
  }

  const filteredStudents = useMemo(() => {
    const q = studentQuery.trim();
    if (!q) return students;
    return students.filter((s) => s.fullName.includes(q));
  }, [students, studentQuery]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");

    if (!studentId) {
      setMessage("请先选择学生");
      return;
    }

    const skillUpdates = Object.entries(skillDraft)
      .filter(([skillId, status]) => {
        const original = skills.find((s) => s.id === skillId)?.status;
        return original && original !== status;
      })
      .map(([skillId, status]) => ({ skillId, status }));

    const res = await fetch("/api/teacher/lessons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        studentId,
        lessonDate,
        startTime: startTime || null,
        endTime: endTime || null,
        content,
        incidentNote: incidentNote || null,
        teacherComment: teacherComment || null,
        nextGoal: nextGoal || null,
        attendance,
        skillUpdates
      })
    });

    const data = await res.json();
    if (!res.ok || !data.ok) {
      setMessage(data.error || "提交失败");
      return;
    }

    const left = data.data?.remainingClasses;
    setMessage(
      typeof left === "number" ? `已保存，剩余课时 ${left}` : "已保存"
    );
    setStudentId("");
    setStudentName("");
    setStudentLevelName("");
    setRemainingClasses(null);
    setSkills([]);
    setSkillDraft({});
    setContent("");
    setIncidentNote("");
    setTeacherComment("");
    setNextGoal("");
    setStartTime("");
    setEndTime("");
    setAttendance("PRESENT");
    setShowForm(false);
    load();
  }

  const lowClasses =
    remainingClasses !== null && remainingClasses <= 3;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <h1 className="text-xl sm:text-2xl font-bold text-primary">课程记录</h1>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowForm((v) => !v)}
            className="w-full sm:w-auto bg-primary hover:bg-teal text-white text-sm px-4 py-2 rounded-lg transition"
          >
            {showForm ? "取消" : "+ 新建课程记录"}
          </button>
        </div>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-xl p-4 sm:p-6 shadow-sm space-y-3 mb-6">
          <div>
            <label className="block text-sm font-medium text-primary mb-1">学生 *</label>
            <button
              type="button"
              onClick={() => setShowStudentPicker(true)}
              className="w-full text-left px-3 py-2 border border-teal/40 rounded-lg text-sm bg-white hover:bg-breeze"
            >
              {studentName || "点击选择学生"}
            </button>
            {studentId && (
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                {studentLevelName && (
                  <span className="px-2 py-1 rounded-full bg-breeze text-primary">
                    当前等级：{studentLevelName}
                  </span>
                )}
                {remainingClasses !== null && (
                  <span
                    className={`px-2 py-1 rounded-full ${
                      lowClasses
                        ? "bg-orange text-white"
                        : "bg-teal/15 text-primary"
                    }`}
                  >
                    剩余课时：{remainingClasses}
                    {lowClasses ? "（请提醒续费）" : ""}
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-sm font-medium text-primary mb-1">日期 *</label>
              <input type="date" value={lessonDate} onChange={(e) => setLessonDate(e.target.value)} required
                className="w-full px-3 py-2 border border-teal/40 rounded-lg text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-primary mb-1">开始时间</label>
              <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)}
                className="w-full px-3 py-2 border border-teal/40 rounded-lg text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-primary mb-1">结束时间</label>
              <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)}
                className="w-full px-3 py-2 border border-teal/40 rounded-lg text-sm" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-primary mb-1">上课内容 *</label>
            <textarea value={content} onChange={(e) => setContent(e.target.value)} required rows={2}
              className="w-full px-3 py-2 border border-teal/40 rounded-lg text-sm" />
          </div>

          <div>
            <label className="block text-sm font-medium text-primary mb-1">考勤 *</label>
            <select value={attendance} onChange={(e) => setAttendance(e.target.value)}
              className="w-full px-3 py-2 border border-teal/40 rounded-lg text-sm">
                {ATTENDANCE_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
            </select>
            <p className="mt-1 text-xs text-primary/60">
              选择「到课」保存时会自动扣减 1 课时；请假 / 缺席不扣课时。
            </p>
          </div>

          {studentId && (
            <div className="rounded-lg border border-teal/30 bg-breeze/50 p-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-primary">本次技能进度</span>
                <span className="text-xs text-primary/60">
                  {loadingSkills ? "加载中…" : `共 ${skills.length} 项`}
                </span>
              </div>
              {skills.length === 0 && !loadingSkills ? (
                <p className="text-xs text-primary/60">
                  该学生当前等级还没有技能项，可先到「学习进度」初始化。
                </p>
              ) : (
                <ul className="space-y-2">
                  {skills.map((skill) => (
                    <li
                      key={skill.id}
                      className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 border-t border-teal/10 pt-2 first:border-t-0 first:pt-0"
                    >
                      <span className="text-sm text-primary">{skill.name}</span>
                      <select
                        value={skillDraft[skill.id] || "NOT_STARTED"}
                        onChange={(e) =>
                          setSkillDraft((prev) => ({ ...prev, [skill.id]: e.target.value }))
                        }
                        className="px-2 py-1 border border-teal/40 rounded-lg text-xs bg-white text-primary sm:w-32"
                      >
                        <option value="NOT_STARTED">未开始</option>
                        <option value="LEARNING">学习中</option>
                        <option value="MASTERED">已掌握</option>
                      </select>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-primary mb-1">情况说明（意外等）</label>
            <textarea value={incidentNote} onChange={(e) => setIncidentNote(e.target.value)} rows={2}
              className="w-full px-3 py-2 border border-teal/40 rounded-lg text-sm" />
          </div>

          <div>
            <label className="block text-sm font-medium text-primary mb-1">老师评语</label>
            <textarea value={teacherComment} onChange={(e) => setTeacherComment(e.target.value)} rows={2}
              className="w-full px-3 py-2 border border-teal/40 rounded-lg text-sm" />
          </div>

          <div>
            <label className="block text-sm font-medium text-primary mb-1">下次目标</label>
            <input value={nextGoal} onChange={(e) => setNextGoal(e.target.value)}
              className="w-full px-3 py-2 border border-teal/40 rounded-lg text-sm" />
          </div>

          {message && <div className="text-sm text-primary/80 bg-breeze px-3 py-2 rounded-lg">{message}</div>}

          <button type="submit"
            className="bg-primary hover:bg-teal text-white text-sm px-5 py-2 rounded-lg">
            保存课程记录
          </button>
        </form>
      )}

      {/* 学生选择弹窗 */}
      {showStudentPicker && (
        <div className="fixed inset-0 bg-primary/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
            <div className="p-4 border-b border-teal/10">
              <input
                autoFocus
                value={studentQuery}
                onChange={(e) => setStudentQuery(e.target.value)}
                placeholder="搜索学生姓名…"
                className="w-full px-3 py-2 border border-teal/40 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal"
              />
            </div>
            <ul className="max-h-80 overflow-y-auto">
              {filteredStudents.length === 0 ? (
                <li className="p-4 text-sm text-primary/60">没有匹配的学生</li>
              ) : (
                filteredStudents.map((s) => (
                  <li key={s.id}>
                    <button
                      type="button"
                      onClick={() => selectStudent(s.id, s.fullName)}
                      className="w-full flex items-center gap-2 text-left px-4 py-3 hover:bg-breeze text-sm"
                    >
                      <LevelImage
                        src={s.currentLevel?.imageUrl}
                        alt={s.currentLevel?.animalName || "等级图片"}
                        className="h-7 w-7 shrink-0"
                      />
                      {s.fullName}
                    </button>
                  </li>
                ))
              )}
            </ul>
            <div className="p-3 border-t border-teal/10 text-right">
              <button
                type="button"
                onClick={() => { setShowStudentPicker(false); setStudentQuery(""); }}
                className="text-sm text-primary/80 px-3 py-1"
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}

      {message && !showForm && (
        <div className="mb-4 text-sm text-primary/80 bg-breeze px-3 py-2 rounded-lg">
          {message}
        </div>
      )}

      {lessons.length === 0 ? (
        <div className="bg-white rounded-xl p-6 shadow-sm text-sm text-primary/60">还没有课程记录。</div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm overflow-x-auto">
          <table className="w-full min-w-[680px] text-sm">
            <thead className="bg-breeze text-primary/80">
              <tr>
                <th className="text-left px-4 py-3">日期</th>
                <th className="text-left px-4 py-3">时间</th>
                <th className="text-left px-4 py-3">学生</th>
                <th className="text-left px-4 py-3">考勤</th>
                <th className="text-left px-4 py-3">内容</th>
                <th className="text-left px-4 py-3">情况</th>
              </tr>
            </thead>
            <tbody>
              {lessons.map((l) => (
                <tr key={l.id} className="border-t border-teal/10">
                  <td className="px-4 py-3 text-xs text-primary/60 whitespace-nowrap">
                    {new Date(l.lessonDate).toLocaleDateString("zh-CN")}
                  </td>
                  <td className="px-4 py-3 text-xs text-primary/60">
                    {l.startTime && l.endTime ? `${l.startTime}–${l.endTime}` : "—"}
                  </td>
                  <td className="px-4 py-3">{l.student.fullName}</td>
                  <td className="px-4 py-3">
                    <select
                      value={l.attendance || "PRESENT"}
                      disabled={savingAttendance === l.id}
                      onChange={(e) => handleAttendanceChange(l.id, e.target.value)}
                      className="px-2 py-1 border border-teal/40 rounded-lg text-xs bg-white text-primary focus:outline-none focus:ring-2 focus:ring-teal disabled:opacity-50"
                      aria-label={`${l.student.fullName} 的考勤`}
                    >
                      {ATTENDANCE_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3 text-xs text-primary/80 max-w-xs truncate">{l.content}</td>
                  <td className="px-4 py-3 text-xs text-primary/80 max-w-xs truncate">{l.incidentNote || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}