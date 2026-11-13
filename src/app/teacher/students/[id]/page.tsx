"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { LevelImage } from "@/components/ui/LevelImage";
import { StudentAvatar } from "@/components/ui/StudentAvatar";
import { attendanceLabel } from "@/lib/attendance";
import { computeAttendanceStats, missedLessons, attendanceRateLabel } from "@/lib/attendance-stats";

export default function TeacherStudentDetailPage() {
  const params = useParams<{ id: string }>();
  const [student, setStudent] = useState<any>(null);
  const [error, setError] = useState("");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [photoVersion, setPhotoVersion] = useState(0);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoMessage, setPhotoMessage] = useState("");

  useEffect(() => {
    fetch(`/api/teacher/students/${params.id}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.ok) setStudent(d.data);
        else setError(d.error || "加载失败");
      })
      .catch(() => setError("加载失败"));
  }, [params.id]);

  function pickPhoto(file: File | null) {
    setPhotoMessage("");
    if (!file) {
      setPhotoFile(null);
      setPhotoPreview("");
      return;
    }
    if (!file.type.startsWith("image/")) {
      setPhotoMessage("请选择图片文件");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setPhotoMessage("照片不能超过 5MB");
      return;
    }
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  }

  async function uploadPhoto() {
    if (!photoFile) {
      setPhotoMessage("请先选择照片");
      return;
    }

    setUploadingPhoto(true);
    setPhotoMessage("");

    try {
      const form = new FormData();
      form.append("file", photoFile);

      const res = await fetch(`/api/teacher/students/${params.id}/photo`, {
        method: "POST",
        body: form
      });
      const data = await res.json();

      if (!res.ok || !data.ok) {
        setPhotoMessage(data.error || "照片上传失败");
        return;
      }

      setPhotoMessage("照片已上传");
      setPhotoFile(null);
      setPhotoPreview("");
      setPhotoVersion(Date.now());
      fetch(`/api/teacher/students/${params.id}`)
        .then((r) => r.json())
        .then((d) => {
          if (d.ok) setStudent(d.data);
        });
    } catch {
      setPhotoMessage("照片上传失败，请稍后重试");
    } finally {
      setUploadingPhoto(false);
    }
  }

  async function removePhoto() {
    if (!confirm("确定删除该学生的照片？删除后头像将恢复为默认占位图。")) return;

    setUploadingPhoto(true);
    setPhotoMessage("");
    try {
      const res = await fetch(`/api/teacher/students/${params.id}/photo`, {
        method: "DELETE"
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setPhotoMessage(data.error || "删除照片失败");
        return;
      }
      setPhotoMessage("照片已删除");
      setPhotoVersion(Date.now());
      setPhotoFile(null);
      setPhotoPreview("");
      fetch(`/api/teacher/students/${params.id}`)
        .then((r) => r.json())
        .then((d) => {
          if (d.ok) setStudent(d.data);
        });
    } catch {
      setPhotoMessage("删除照片失败，请稍后重试");
    } finally {
      setUploadingPhoto(false);
    }
  }

  if (error) return <div className="text-sm text-orange">{error}</div>;
  if (!student) return <div className="text-sm text-primary/60">加载中...</div>;

  const attendanceStats = student.attendanceStats || computeAttendanceStats(student.lessons || []);
  const missed = missedLessons(student.lessons || []);
  const attendanceRate = attendanceStats.rate;

  const rateColor =
    attendanceRate === null
      ? "text-primary/60"
      : attendanceRate >= 90
      ? "text-teal"
      : attendanceRate >= 70
      ? "text-primary"
      : "text-orange";

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div className="flex items-center gap-3">
          <StudentAvatar
            src={
              photoPreview ||
              (student.avatarUrl
                ? `${student.avatarUrl}${student.avatarUrl.includes("?") ? "&" : "?"}v=${photoVersion}`
                : "")
            }
            alt={student.fullName}
            className="w-12 h-12 shrink-0"
          />
          <h1 className="text-xl sm:text-2xl font-bold text-primary">{student.fullName}</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/teacher/students/${student.id}/report`}
            className="bg-teal hover:bg-teal/80 text-white text-sm px-4 py-2 rounded-lg"
          >
            学习报告
          </Link>
          <Link
            href={`/teacher/students/${student.id}/history`}
            className="bg-primary hover:bg-teal text-white text-sm px-4 py-2 rounded-lg"
          >
            历史课程记录
          </Link>
          <Link
            href={`/teacher/students/${student.id}/level-request`}
            className="bg-orange hover:bg-orange/90 text-white text-sm px-4 py-2 rounded-lg"
          >
            提交升级建议
          </Link>
        </div>
      </div>

      {/* 照片上传（老师端） */}
      <div className="bg-white rounded-xl p-5 shadow-sm mt-4">
        <h2 className="font-semibold text-primary text-base mb-3">学生照片</h2>
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <StudentAvatar
            src={
              photoPreview ||
              (student.avatarUrl
                ? `${student.avatarUrl}${student.avatarUrl.includes("?") ? "&" : "?"}v=${photoVersion}`
                : "")
            }
            alt={student.fullName}
            className="w-20 h-20 shrink-0"
          />
          <div className="flex-1">
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              capture="user"
              onChange={(e) => {
                pickPhoto(e.target.files?.[0] || null);
                setTimeout(uploadPhoto, 100);
              }}
              className="hidden"
              id="teacher-student-photo"
            />
            <div className="flex flex-wrap items-center gap-2">
              <label
                htmlFor="teacher-student-photo"
                className="cursor-pointer bg-primary hover:bg-teal text-white text-sm px-4 py-2 rounded-lg transition"
              >
                {uploadingPhoto ? "上传中..." : "拍照 / 选择照片"}
              </label>
              {student.avatarUrl && (
                <button
                  type="button"
                  onClick={removePhoto}
                  disabled={uploadingPhoto}
                  className="text-sm text-orange hover:text-orange/80 disabled:text-orange/40"
                >
                  删除照片
                </button>
              )}
            </div>
            {photoMessage && (
              <p className="mt-2 text-xs text-primary bg-breeze px-2 py-1.5 rounded inline-block">
                {photoMessage}
              </p>
            )}
            <p className="mt-2 text-xs text-primary/50">
              支持 JPG、PNG、WEBP 格式，大小不超过 5MB。手机端可调用相册或摄像头。
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
        <div className="bg-white rounded-xl p-5 shadow-sm">
          <div className="text-xs text-primary/60 mb-1">当前等级</div>
          <div className="text-lg flex items-center gap-2">
            <LevelImage
              src={student.currentLevel?.imageUrl}
              alt={student.currentLevel?.animalName || "等级图片"}
              className="h-8 w-8"
            />
            {student.currentLevel ? student.currentLevel.animalName : "未指定"}
          </div>
        </div>
        <div className="bg-white rounded-xl p-5 shadow-sm">
          <div className="text-xs text-primary/60 mb-1">课程记录数</div>
          <div className="text-lg">{student.lessons?.length || 0}</div>
        </div>
        <div className="bg-white rounded-xl p-5 shadow-sm">
          <div className="text-xs text-primary/60 mb-1">直属老师</div>
          <div className="text-lg">
            {student.assignments?.[0]?.teacher.fullName || "—"}
          </div>
        </div>
      </div>

      {/* 出勤率 */}
      <div className="bg-white rounded-xl p-5 shadow-sm mt-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="font-semibold text-primary text-base">出勤率统计</h2>
            <p className="text-xs text-primary/60 mt-1">
              基于真实课程记录自动计算，仅统计「到课 + 缺席」；没有来的课会有在下面列出。
            </p>
          </div>
          <div className="text-right">
            <div className={`text-2xl font-bold ${rateColor}`}>
              {attendanceRate === null ? "--" : `${attendanceRate}%`}
            </div>
            <div className="text-xs text-primary/60">{attendanceRateLabel(attendanceStats.rate)}</div>
          </div>
        </div>

        <div className="mt-4 h-3 w-full rounded-full bg-breeze overflow-hidden">
          <div
            className="h-full bg-teal rounded-full transition-all"
            style={{ width: `${attendanceRate ?? 0}%` }}
          />
        </div>

        <div className="grid grid-cols-3 gap-3 mt-4 text-center">
          <div className="bg-breeze rounded-lg p-3">
            <div className="text-xs text-primary/60">上课总次数</div>
            <div className="text-lg font-semibold text-primary">{attendanceStats.total}</div>
          </div>
          <div className="bg-breeze rounded-lg p-3">
            <div className="text-xs text-primary/60">到课</div>
            <div className="text-lg font-semibold text-teal">{attendanceStats.present}</div>
          </div>
          <div className="bg-breeze rounded-lg p-3">
            <div className="text-xs text-primary/60">缺席</div>
            <div className="text-lg font-semibold text-orange">{attendanceStats.absent}</div>
          </div>
        </div>
      </div>

      {/* 最近没来的课 */}
      <div className="bg-white rounded-xl p-5 shadow-sm mt-4">
        <h2 className="font-semibold text-primary text-base mb-3">最近没有来的课</h2>
        {missed.length === 0 ? (
          <p className="text-sm text-primary/60">最近的课程记录都没有缺席/请假，整体规律不错。</p>
        ) : (
          <ul className="space-y-2">
            {missed.map((l) => (
              <li
                key={l.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-teal/15 px-3 py-2 text-sm"
              >
                <div>
                  <span className="text-primary/70 text-xs">
                    {new Date(l.lessonDate).toLocaleDateString("zh-CN")}
                    {l.startTime && l.endTime ? `　${l.startTime}–${l.endTime}` : ""}
                  </span>
                  <div className="text-primary mt-0.5">{l.content}</div>
                </div>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full ${
                    l.attendance === "ABSENT"
                      ? "bg-orange text-white"
                      : "bg-breeze text-primary border border-teal/40"
                  }`}
                >
                  {attendanceLabel(l.attendance)} 
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}