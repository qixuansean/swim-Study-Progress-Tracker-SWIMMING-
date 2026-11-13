"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { LevelImage } from "@/components/ui/LevelImage";
import { StudentAvatar } from "@/components/ui/StudentAvatar";

interface Teacher {
  id: string;
  fullName: string;
}

interface Level {
  id: string;
  order: number;
  animalName: string;
}

export default function StudentDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [student, setStudent] = useState<any>(null);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [levels, setLevels] = useState<Level[]>([]);
  const [selectedTeacherId, setSelectedTeacherId] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [photoVersion, setPhotoVersion] = useState(0);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoMessage, setPhotoMessage] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editMessage, setEditMessage] = useState("");
  const [notice, setNotice] = useState("");
  const [editForm, setEditForm] = useState({
    fullName: "",
    nickname: "",
    gender: "",
    birthDate: "",
    currentLevelId: ""
  });

  async function load() {
    const [sRes, tRes, lRes] = await Promise.all([
      fetch(`/api/admin/students/${params.id}`).then((r) => r.json()),
      fetch("/api/admin/teachers").then((r) => r.json()),
      fetch("/api/admin/levels").then((r) => r.json())
    ]);
    if (sRes.ok) setStudent(sRes.data);
    else setError(sRes.error || "加载失败");
    if (sRes.ok) setAvatarUrl(sRes.data.avatarUrl || "");
    if (tRes.ok) setTeachers(tRes.data);
    if (lRes.ok) setLevels(lRes.data);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.id]);

  useEffect(() => {
    return () => {
      if (photoPreview) URL.revokeObjectURL(photoPreview);
    };
  }, [photoPreview]);

  function openEdit() {
    setMessage("");
    setEditMessage("");
    setNotice("");
    setEditForm({
      fullName: student.fullName || "",
      nickname: student.nickname || "",
      gender: student.gender || "",
      birthDate: student.birthDate ? String(student.birthDate).slice(0, 10) : "",
      currentLevelId: student.currentLevelId || ""
    });
    setEditing(true);
  }

  async function saveStudent() {
    setEditMessage("");
    if (!editForm.fullName.trim()) {
      setEditMessage("姓名不能为空");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(`/api/admin/students/${params.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: editForm.fullName.trim(),
          nickname: editForm.nickname.trim() || null,
          gender: editForm.gender || null,
          birthDate: editForm.birthDate || null,
          currentLevelId: editForm.currentLevelId || null
        })
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setEditMessage(data.error || "保存失败");
        return;
      }
      setNotice("资料已保存");
      setEditing(false);
      load();
      router.refresh();
    } catch {
      setEditMessage("保存失败，请稍后重试");
    } finally {
      setSaving(false);
    }
  }

  async function assignTeacher() {
    if (!selectedTeacherId) return;
    setMessage("");
    const res = await fetch(`/api/admin/students/${params.id}/assign-teacher`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ teacherId: selectedTeacherId, isPrimary: true })
    });
    const data = await res.json();
    if (!res.ok || !data.ok) { setMessage(data.error || "分配失败"); return; }
    setMessage("分配成功");
    setSelectedTeacherId("");
    load();
    router.refresh();
  }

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
    
    // 自动发起上传
    setTimeout(() => {
      const btn = document.getElementById('admin-upload-trigger');
      if (btn) btn.click();
    }, 100);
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

      const res = await fetch(`/api/admin/students/${params.id}/photo`, {
        method: "POST",
        body: form
      });
      const data = await res.json();

      if (!res.ok || !data.ok) {
        setPhotoMessage(data.error || "照片上传失败");
        return;
      }

      setAvatarUrl(data.data.avatarUrl || "");
      setPhotoVersion(Date.now());
      setPhotoFile(null);
      setPhotoPreview("");
      setPhotoMessage("照片已上传");
      load();
      router.refresh();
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
      const res = await fetch(`/api/admin/students/${params.id}/photo`, {
        method: "DELETE"
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setPhotoMessage(data.error || "删除照片失败");
        return;
      }
      setAvatarUrl("");
      setPhotoVersion(Date.now());
      setPhotoMessage("照片已删除");
      load();
      router.refresh();
    } catch {
      setPhotoMessage("删除照片失败，请稍后重试");
    } finally {
      setUploadingPhoto(false);
    }
  }

  async function deleteStudent() {
    if (!confirm("确定删除该学生？此操作不可恢复。")) return;
    const res = await fetch(`/api/admin/students/${params.id}`, { method: "DELETE" });
    const data = await res.json();
    if (!data.ok) { alert(data.error || "删除失败"); return; }
    router.push("/admin/students");
    router.refresh();
  }

  if (error) return <div className="text-sm text-orange">{error}</div>;
  if (!student) return <div className="text-sm text-primary/60">加载中...</div>;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <h1 className="text-xl sm:text-2xl font-bold text-primary">
          {student.fullName}
          {student.nickname && (
            <span className="text-sm text-primary/60 ml-2">({student.nickname})</span>
          )}
        </h1>
        <div className="flex items-center gap-2">
          <button onClick={() => (editing ? setEditing(false) : openEdit())}
            className="bg-breeze text-primary border border-teal/40 hover:border-teal text-sm px-4 py-2 rounded-lg">
            {editing ? "取消编辑" : "编辑资料"}
          </button>
          <button onClick={deleteStudent}
            className="bg-orange hover:bg-orange/80 text-white text-sm px-4 py-2 rounded-lg">
            删除学生
          </button>
        </div>
      </div>

      {notice && (
        <div className="mb-4 text-sm text-primary bg-teal/10 border border-teal/30 px-3 py-2 rounded-lg">
          {notice}
        </div>
      )}

      {editing && (
        <div className="bg-white rounded-xl p-6 shadow-sm mb-6">
          <h2 className="font-semibold text-primary mb-4">编辑学生资料</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-primary mb-1">姓名 *</label>
              <input
                value={editForm.fullName}
                onChange={(e) => setEditForm((f) => ({ ...f, fullName: e.target.value }))}
                className="w-full px-3 py-2 border border-teal/40 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-primary mb-1">昵称</label>
              <input
                value={editForm.nickname}
                onChange={(e) => setEditForm((f) => ({ ...f, nickname: e.target.value }))}
                className="w-full px-3 py-2 border border-teal/40 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-primary mb-1">性别</label>
              <select
                value={editForm.gender}
                onChange={(e) => setEditForm((f) => ({ ...f, gender: e.target.value }))}
                className="w-full px-3 py-2 border border-teal/40 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal"
              >
                <option value="">未指定</option>
                <option value="M">男</option>
                <option value="F">女</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-primary mb-1">出生日期</label>
              <input
                type="date"
                value={editForm.birthDate}
                onChange={(e) => setEditForm((f) => ({ ...f, birthDate: e.target.value }))}
                className="w-full px-3 py-2 border border-teal/40 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-primary mb-1">当前等级</label>
              <select
                value={editForm.currentLevelId}
                onChange={(e) => setEditForm((f) => ({ ...f, currentLevelId: e.target.value }))}
                className="w-full px-3 py-2 border border-teal/40 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal"
              >
                <option value="">未指定</option>
                {levels.map((level) => (
                  <option key={level.id} value={level.id}>
                    Level {level.order} · {level.animalName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {editMessage && (
            <div className="mt-3 text-sm text-primary/80 bg-breeze px-3 py-2 rounded-lg">
              {editMessage}
            </div>
          )}

          <button
            type="button"
            onClick={saveStudent}
            disabled={saving}
            className="mt-4 bg-primary hover:bg-teal disabled:bg-primary/30 text-white text-sm px-5 py-2 rounded-lg"
          >
            {saving ? "保存中..." : "保存修改"}
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h2 className="font-semibold text-primary mb-3">基本信息</h2>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-primary/60">当前等级</dt>
              <dd className="flex items-center gap-2">
                <LevelImage
                  src={student.currentLevel?.imageUrl}
                  alt={student.currentLevel?.animalName || "等级图片"}
                  className="h-7 w-7"
                />
                {student.currentLevel ? student.currentLevel.animalName : "未指定"}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-primary/60">状态</dt>
              <dd>{student.status === "ACTIVE" ? "在读" : "已停用"}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-primary/60">直属老师</dt>
              <dd>{student.assignments?.[0]?.teacher.fullName || "未分配"}</dd>
            </div>
          </dl>

          <div className="mt-4 pt-4 border-t border-teal/10">
            <div className="flex items-start gap-3">
              <StudentAvatar
                src={
                  photoPreview ||
                  (avatarUrl
                    ? `${avatarUrl}${avatarUrl.includes("?") ? "&" : "?"}v=${photoVersion}`
                    : "")
                }
                alt={student.fullName}
                className="w-16 h-16 shrink-0"
              />
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-medium text-primary mb-1">学生照片</h3>
                <p className="text-xs text-primary/60 leading-relaxed mb-2">
                  从电脑选择一张正面清晰的照片，系统会自动保存为
                  <code className="mx-1 px-1 py-0.5 rounded bg-breeze text-primary">
                    /students/{student.id}.jpg
                  </code>
                  并更新头像。照片仅用于学生头像展示，不再用于人脸识别。
                </p>

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => pickPhoto(e.target.files?.[0] || null)}
                  className="hidden"
                  id="admin-student-photo"
                />

                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <label
                    htmlFor="admin-student-photo"
                    className="cursor-pointer bg-primary hover:bg-teal text-white text-xs px-3 py-1.5 rounded-lg transition"
                  >
                    {uploadingPhoto ? "上传中..." : "上传 / 更换照片"}
                  </label>
                  <button
                    id="admin-upload-trigger"
                    type="button"
                    onClick={uploadPhoto}
                    disabled={uploadingPhoto || !photoFile}
                    className="hidden"
                  >
                    开始上传
                  </button>
                  {avatarUrl && (
                    <button
                      type="button"
                      onClick={removePhoto}
                      disabled={uploadingPhoto}
                      className="text-xs text-orange hover:text-orange/80 disabled:text-orange/40"
                    >
                      删除照片
                    </button>
                  )}
                </div>

                {avatarUrl && (
                  <p className="mt-2 text-xs text-primary/50 break-all">
                    当前照片：{avatarUrl}
                  </p>
                )}
                {photoMessage && (
                  <p className="mt-2 text-xs text-primary bg-breeze px-2 py-1.5 rounded">
                    {photoMessage}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h2 className="font-semibold text-primary mb-3">分配老师</h2>
          <div className="flex gap-2">
            <select value={selectedTeacherId} onChange={(e) => setSelectedTeacherId(e.target.value)}
              className="flex-1 px-3 py-2 border border-teal/40 rounded-lg text-sm">
              <option value="">选择老师</option>
              {teachers.map((t) => (
                <option key={t.id} value={t.id}>{t.fullName}</option>
              ))}
            </select>
            <button onClick={assignTeacher}
              className="bg-primary hover:bg-teal text-white text-sm px-4 py-2 rounded-lg">
              分配
            </button>
          </div>
          {message && !editing && <div className="mt-2 text-sm text-primary/80">{message}</div>}
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm md:col-span-2">
          <h2 className="font-semibold text-primary mb-3">关联家长</h2>
          <ul className="space-y-2 text-sm">
            {student.parents?.length ? (
              student.parents.map((p: any) => (
                <li key={p.parent.id} className="flex justify-between border-b border-teal/10 pb-2 last:border-0">
                  <Link href={`/admin/parents/${p.parent.id}`} className="text-teal hover:underline">
                    {p.parent.fullName}
                  </Link>
                  <span className="text-primary/60">{p.parent.user?.email}</span>
                </li>
              ))
            ) : (
              <li className="text-primary/60">还没有关联家长</li>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}