import Link from "next/link";
import { prisma } from "@/lib/db";
import { LevelImage } from "@/components/ui/LevelImage";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const [studentCount, teacherCount, lessonCount, pendingRequests] =
    await Promise.all([
      prisma.student.count({ where: { status: "ACTIVE" } }),
      prisma.teacher.count(),
      prisma.lessonRecord.count(),
      prisma.levelChangeRequest.count({ where: { status: "PENDING" } })
    ]);

  const levels = await prisma.level.findMany({
    orderBy: { order: "asc" },
    include: { _count: { select: { students: true } } }
  });

  return (
    <div>
      <h1 className="text-xl sm:text-2xl font-bold text-primary mb-6">管理员总览</h1>

      {/* 统计卡片 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="在读学生" value={studentCount} href="/admin/students" />
        <StatCard label="老师总数" value={teacherCount} href="/admin/teachers" />
        <StatCard label="课程记录" value={lessonCount} href="/admin/lessons" />
        <StatCard
          label="待审核升级"
          value={pendingRequests}
          href="/admin/level-requests"
          highlight={pendingRequests > 0}
        />
      </div>

      {/* 纵向曲线路线图 */}
      <div className="bg-white rounded-2xl p-8 shadow-sm">
        <h2 className="font-semibold text-primary mb-6">动物等级路线图</h2>
        <div className="relative">
          {/* 纵向曲线背景线 */}
          <svg
            className="absolute left-12 top-0 w-8 h-full pointer-events-none"
            preserveAspectRatio="none"
            viewBox="0 0 32 1000"
            fill="none"
          >
            <path
              d="M 16 0 C 32 250, 0 500, 16 750 C 24 875, 8 950, 16 1000"
              stroke="#02BAD6"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </svg>

          <ul className="relative space-y-8">
            {levels.map((lv) => (
              <li key={lv.id} className="flex items-center gap-6">
                <div className="w-24 flex justify-center">
                  <div className="w-14 h-14 rounded-full bg-breeze border-2 border-teal/30 flex items-center justify-center">
                    <LevelImage
                      src={lv.imageUrl}
                      alt={lv.animalName}
                      className="h-9 w-9"
                    />
                  </div>
                </div>
                <div>
                  <div className="text-xs text-primary/40">Level {lv.order}</div>
                  <div className="font-semibold text-primary">
                    {lv.animalName}
                    <span className="text-xs text-primary/40 ml-2">
                      {lv.englishName}
                    </span>
                  </div>
                  <div className="text-sm text-primary/60">{lv.stageGoal}</div>
                  <div className="text-xs text-teal mt-1">
                    {lv._count.students} 名学生在此级
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  href,
  highlight
}: {
  label: string;
  value: number;
  href: string;
  highlight?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`bg-white rounded-xl p-5 shadow-sm hover:shadow-md transition border-l-4 ${
        highlight ? "border-orange ring-2 ring-orange/30" : "border-teal"
      }`}
    >
      <div className="text-sm text-primary/60">{label}</div>
      <div className="text-xl sm:text-2xl font-bold text-primary mt-1">{value}</div>
    </Link>
  );
}
