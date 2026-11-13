import Link from "next/link";
import { prisma } from "@/lib/db";
import { LevelImage } from "@/components/ui/LevelImage";
import { StudentAvatar } from "@/components/ui/StudentAvatar";

export const dynamic = "force-dynamic";

export default async function AdminStudentsPage({
  searchParams
}: {
  searchParams: { q?: string };
}) {
  const q = searchParams.q?.trim() || "";

  const students = await prisma.student.findMany({
    where: q
      ? {
          OR: [
            { fullName: { contains: q } },
            { nickname: { contains: q } }
          ]
        }
      : undefined,
    orderBy: { createdAt: "desc" },
    include: {
      currentLevel: true,
      assignments: { where: { endedAt: null }, include: { teacher: true } }
    }
  });

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <h1 className="text-xl sm:text-2xl font-bold text-primary">学生管理</h1>
        <Link
          href="/admin/students/new"
          className="bg-primary hover:bg-teal text-white text-sm px-4 py-2 rounded-lg transition"
        >
          + 新增学生
        </Link>
      </div>

      <form className="mb-4" action="/admin/students">
        <input
          name="q"
          defaultValue={q}
          placeholder="搜索学生姓名或昵称…"
          className="w-full max-w-md px-3 py-2 border border-teal/40 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal"
        />
      </form>

      {students.length === 0 ? (
        <div className="bg-white rounded-xl p-6 shadow-sm text-sm text-primary/60">
          {q ? `没有找到匹配「${q}」的学生。` : "还没有学生。点击右上角「新增学生」开始。"}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="bg-breeze text-primary/80">
              <tr>
                <th className="text-left px-4 py-3">姓名</th>
                <th className="text-left px-4 py-3">当前等级</th>
                <th className="text-left px-4 py-3">直属老师</th>
                <th className="text-left px-4 py-3">状态</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s) => (
                <tr key={s.id} className="border-t border-teal/10">
                  <td className="px-4 py-3">
                    <span className="flex items-center gap-3">
                      <StudentAvatar
                        src={s.avatarUrl}
                        alt={s.fullName}
                        className="w-10 h-10 shrink-0"
                      />
                      <Link href={`/admin/students/${s.id}`} className="text-teal hover:underline">
                        {s.fullName}
                      </Link>
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {s.currentLevel ? (
                      <span className="flex items-center gap-2">
                        <LevelImage
                          src={s.currentLevel.imageUrl}
                          alt={s.currentLevel.animalName}
                          className="h-7 w-7"
                        />
                        {s.currentLevel.animalName}
                      </span>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="px-4 py-3">{s.assignments[0]?.teacher.fullName || "未分配"}</td>
                  <td className="px-4 py-3">{s.status === "ACTIVE" ? "在读" : "已停用"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}