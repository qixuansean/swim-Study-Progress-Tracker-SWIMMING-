"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

export default function EditLessonPage() {
  const params = useParams<{ id: string; lessonId: string }>();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const [lessonDate, setLessonDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [content, setContent] = useState("");
  const [incidentNote, setIncidentNote] = useState("");
  const [teacherComment, setTeacherComment] = useState("");
  const [nextGoal, setNextGoal] = useState("");

  useEffect(() => {
    fetch(`/api/teacher/students/${params.id}/lessons/${params.lessonId}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.ok) {
          const l = d.data;
          setLessonDate(l.lessonDate.slice(0, 10));
          setStartTime(l.startTime || "");
          setEndTime(l.endTime || "");
          setContent(l.content);
          setIncidentNote(l.incidentNote || "");
          setTeacherComment(l.teacherComment || "");
          setNextGoal(l.nextGoal || "");
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [params.id, params.lessonId]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");

    const res = await fetch(
      `/api/teacher/students/${params.id}/lessons/${params.lessonId}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonDate,
          startTime: startTime || null,
          endTime: endTime || null,
          content,
          incidentNote: incidentNote || null,
          teacherComment: teacherComment || null,
          nextGoal: nextGoal || null
        })
      }
    );

    const data = await res.json();
    if (!res.ok || !data.ok) {
      setMessage(data.error || "保存失败");
      return;
    }
    router.push(`/teacher/students/${params.id}/history`);
  }

  if (loading) return <div className="text-sm text-primary/60">加载中...</div>;

  return (
    <div className="max-w-2xl">
      <h1 className="text-xl sm:text-2xl font-bold text-primary mb-6">编辑课程记录</h1>
      <form onSubmit={handleSubmit} className="bg-white rounded-xl p-6 shadow-sm space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-sm text-primary mb-1">日期</label>
            <input type="date" value={lessonDate} onChange={(e) => setLessonDate(e.target.value)}
              className="w-full px-3 py-2 border border-teal/40 rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-sm text-primary mb-1">开始</label>
            <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)}
              className="w-full px-3 py-2 border border-teal/40 rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-sm text-primary mb-1">结束</label>
            <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)}
              className="w-full px-3 py-2 border border-teal/40 rounded-lg text-sm" />
          </div>
        </div>
        <div>
          <label className="block text-sm text-primary mb-1">上课内容 *</label>
          <textarea value={content} onChange={(e) => setContent(e.target.value)} required rows={2}
            className="w-full px-3 py-2 border border-teal/40 rounded-lg text-sm" />
        </div>
        <div>
          <label className="block text-sm text-primary mb-1">情况说明</label>
          <textarea value={incidentNote} onChange={(e) => setIncidentNote(e.target.value)} rows={2}
            className="w-full px-3 py-2 border border-teal/40 rounded-lg text-sm" />
        </div>
        <div>
          <label className="block text-sm text-primary mb-1">老师评语</label>
          <textarea value={teacherComment} onChange={(e) => setTeacherComment(e.target.value)} rows={2}
            className="w-full px-3 py-2 border border-teal/40 rounded-lg text-sm" />
        </div>
        <div>
          <label className="block text-sm text-primary mb-1">下次目标</label>
          <input value={nextGoal} onChange={(e) => setNextGoal(e.target.value)}
            className="w-full px-3 py-2 border border-teal/40 rounded-lg text-sm" />
        </div>
        {message && <div className="text-sm text-orange">{message}</div>}
        <button type="submit"
          className="bg-primary hover:bg-teal text-white text-sm px-5 py-2 rounded-lg">
          保存
        </button>
      </form>
    </div>
  );
}