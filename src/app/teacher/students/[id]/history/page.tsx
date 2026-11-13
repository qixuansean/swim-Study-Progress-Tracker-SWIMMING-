"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { attendanceBadgeClass, attendanceLabel } from "@/lib/attendance";

export default function TeacherStudentHistoryPage() {
  const params = useParams<{ id: string }>();
  const [lessons, setLessons] = useState<any[]>([]);

  useEffect(() => {
    fetch(`/api/teacher/students/${params.id}/lessons`)
      .then((r) => r.json())
      .then((d) => { if (d.ok) setLessons(d.data); })
      .catch(() => {});
  }, [params.id]);

  return (
    <div>
      <h1 className="text-xl sm:text-2xl font-bold text-primary mb-6">历史课程记录</h1>
      {lessons.length === 0 ? (
        <div className="bg-white rounded-xl p-6 shadow-sm text-sm text-primary/60">
          暂无课程记录。
        </div>
      ) : (
        <div className="space-y-3">
          {lessons.map((l) => (
            <div key={l.id} className="bg-white rounded-xl p-5 shadow-sm">
              <div className="flex justify-between mb-2">
                <span className="text-sm font-medium text-primary">
                  {new Date(l.lessonDate).toLocaleDateString("zh-CN")}
                  {l.startTime && l.endTime && (
                    <span className="text-xs text-primary/60 ml-2">
                      {l.startTime}–{l.endTime}
                    </span>
                  )}
                  <span
                    className={`ml-2 px-2 py-0.5 rounded text-[11px] ${attendanceBadgeClass(
                      l.attendance
                    )}`}
                  >
                    {attendanceLabel(l.attendance)}
                  </span>
                </span>
              </div>
              <dl className="space-y-1 text-sm">
                <div><dt className="inline text-primary/60">内容：</dt><dd className="inline">{l.content}</dd></div>
                {l.incidentNote && <div><dt className="inline text-primary/60">情况说明：</dt><dd className="inline text-orange">{l.incidentNote}</dd></div>}
                {l.nextGoal && <div><dt className="inline text-primary/60">下次目标：</dt><dd className="inline">{l.nextGoal}</dd></div>}
                {l.teacherComment && <div><dt className="inline text-primary/60">评语：</dt><dd className="inline">{l.teacherComment}</dd></div>}
              </dl>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}