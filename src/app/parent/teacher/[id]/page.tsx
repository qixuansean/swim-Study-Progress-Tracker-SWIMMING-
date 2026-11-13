"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

export default function ParentTeacherPage() {
  const params = useParams<{ id: string }>();
  const [teacher, setTeacher] = useState<any>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/parent/teacher/${params.id}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.ok) setTeacher(d.data);
        else setError(d.error || "加载失败");
      })
      .catch(() => setError("加载失败"));
  }, [params.id]);

  if (error) return <div className="text-sm text-orange">{error}</div>;
  if (!teacher) return <div className="text-sm text-primary/60">加载中...</div>;

  return (
    <div className="max-w-xl">
      <h1 className="text-xl sm:text-2xl font-bold text-primary mb-6">老师资料</h1>
      <div className="bg-white rounded-xl p-6 shadow-sm space-y-3 text-sm">
        <div className="flex justify-between">
          <span className="text-primary/60">姓名</span>
          <span className="text-primary">{teacher.fullName}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-primary/60">电话</span>
          <span className="text-primary">{teacher.phone || "—"}</span>
        </div>
        <div>
          <div className="text-primary/60 mb-1">简介</div>
          <div className="text-primary">{teacher.bio || "—"}</div>
        </div>
      </div>
    </div>
  );
}