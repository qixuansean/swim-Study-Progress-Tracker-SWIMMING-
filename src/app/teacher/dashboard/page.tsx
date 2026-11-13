import Link from "next/link";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function TeacherDashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const userId = (session.user as any).id;
  const teacher = await prisma.teacher.findUnique({
    where: { userId },
    select: { id: true, fullName: true }
  });

  if (!teacher) {
    return (
      <div className="text-sm text-primary/60">
        当前账号还没有老师档案，请联系管理员。
      </div>
    );
  }

  const [studentCount, lessonCount, recentLessons] = await Promise.all([
    prisma.studentTeacherAssignment.count({
      where: { teacherId: teacher.id, endedAt: null }
    }),
    prisma.lessonRecord.count({ where: { teacherId: teacher.id } }),
    prisma.lessonRecord.findMany({
      where: { teacherId: teacher.id },
      orderBy: { lessonDate: "desc" },
      take: 5,
      include: { student: { select: { id: true, fullName: true } } }
    })
  ]);

  return (
    <div>
      <h1 className="text-xl sm:text-2xl font-bold text-primary mb-6">
        教学首页 — {teacher.fullName}
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        <Link
          href="/teacher/students"
          className="bg-white rounded-xl p-5 shadow-sm hover:shadow-md transition"
        >
          <div className="h-1.5 w-10 rounded-full bg-teal mb-3" />
          <div className="text-sm text-primary/60">我的学生</div>
          <div className="text-xl sm:text-2xl font-bold text-primary">{studentCount}</div>
        </Link>
        <div className="bg-white rounded-xl p-5 shadow-sm">
          <div className="h-1.5 w-10 rounded-full bg-primary mb-3" />
          <div className="text-sm text-primary/60">累计课程记录</div>
          <div className="text-xl sm:text-2xl font-bold text-primary">{lessonCount}</div>
        </div>
      </div>

      <div className="bg-white rounded-xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-primary">最近课程记录</h2>
          <Link href="/teacher/students" className="text-sm text-teal hover:underline">
            查看全部学生 →
          </Link>
        </div>
        {recentLessons.length === 0 ? (
          <div className="text-sm text-primary/60">还没有课程记录。</div>
        ) : (
          <ul className="space-y-3">
            {recentLessons.map((l) => (
              <li key={l.id} className="border-b border-teal/10 pb-3 last:border-0">
                <div className="flex justify-between text-xs text-primary/60">
                  <span>{new Date(l.lessonDate).toLocaleDateString("zh-CN")}</span>
                  <Link
                    href={`/teacher/students/${l.student.id}`}
                    className="text-teal hover:underline"
                  >
                    {l.student.fullName}
                  </Link>
                </div>
                <div className="text-sm text-primary mt-1">{l.content}</div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}