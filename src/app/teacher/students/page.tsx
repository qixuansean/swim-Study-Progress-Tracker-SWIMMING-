import Link from "next/link";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { StudentAvatar } from "@/components/ui/StudentAvatar";
import { LevelImage } from "@/components/ui/LevelImage";

export const dynamic = "force-dynamic";

export default async function TeacherStudentsPage({
  searchParams
}: {
  searchParams: { q?: string };
}) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const q = searchParams.q?.trim() || "";
  const userId = (session.user as any).id;
  const teacher = await prisma.teacher.findUnique({
    where: { userId },
    select: { id: true }
  });

  if (!teacher) {
    return <div className="text-sm text-primary/60">当前账号还没有老师档案，请联系管理员。</div>;
  }

  const assignments = await prisma.studentTeacherAssignment.findMany({
    where: {
      teacherId: teacher.id,
      endedAt: null,
      ...(q
        ? { student: { OR: [{ fullName: { contains: q } }, { nickname: { contains: q } }] } }
        : {})
    },
    include: { student: { include: { currentLevel: true } } },
    orderBy: { createdAt: "desc" }
  });

  return (
    <div>
      <h1 className="text-xl sm:text-2xl font-bold text-primary mb-6">我的学生</h1>

      <form className="mb-4" action="/teacher/students">
        <input
          name="q"
          defaultValue={q}
          placeholder="搜索学生姓名…"
          className="w-full max-w-md px-3 py-2 border border-teal/40 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal"
        />
      </form>

      {assignments.length === 0 ? (
        <div className="bg-white rounded-xl p-6 shadow-sm text-sm text-primary/60">
          {q ? `没有找到匹配「${q}」的学生。` : "还没有分配给您的学生。"}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {assignments.map((a) => {
            const s: any = a.student;
            return (
              <Link
                key={s.id}
                href={`/teacher/students/${s.id}`}
                className="bg-white rounded-xl p-5 shadow-sm hover:shadow-md transition"
              >
                <div className="flex items-center gap-3 mb-2">
                  <StudentAvatar
                    src={s.avatarUrl}
                    alt={s.fullName}
                    className="w-14 h-14 shrink-0"
                  />
                  <LevelImage
                    src={s.currentLevel?.imageUrl}
                    alt={s.currentLevel?.animalName || "等级图片"}
                    className="h-9 w-9 shrink-0"
                  />
                  <div>
                    <div className="font-semibold text-primary">{s.fullName}</div>
                    {s.nickname && <div className="text-xs text-primary/60">{s.nickname}</div>}
                  </div>
                </div>
                <div className="text-sm text-primary/80">
                  当前等级：{s.currentLevel ? s.currentLevel.animalName : "未指定"}
                </div>
                <div className="flex items-center justify-between mt-3 pt-3 border-t border-teal/10">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-primary">出勤率</span>
                    <span
                      className={`text-sm font-bold ${
                        typeof s.attendanceStats?.rate === "number" &&
                        s.attendanceStats.rate < 70
                          ? "text-orange"
                          : "text-teal"
                      }`}
                    >
                      {typeof s.attendanceStats?.rate === "number"
                        ? `${s.attendanceStats.rate}%`
                        : "暂无数据"}
                    </span>
                  </div>
                  {s.attendanceStats?.lastMissedAt && (
                    <span className="text-xs text-primary/60">
                      最近未到：{new Date(s.attendanceStats.lastMissedAt).toLocaleDateString("zh-CN")}
                      {s.attendanceStats.lastMissedNote ? ` · ${s.attendanceStats.lastMissedNote}` : ""}
                    </span>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}