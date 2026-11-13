import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { StudentAvatar } from "@/components/ui/StudentAvatar";
import { LevelImage } from "@/components/ui/LevelImage";
import { PrintButton } from "@/components/report/PrintButton";
import { attendanceLabel } from "@/lib/attendance";

export const dynamic = "force-dynamic";

const STATUS_LABEL: Record<string, string> = {
  NOT_STARTED: "未开始",
  LEARNING: "学习中",
  MASTERED: "已掌握"
};

export default async function StudentReportPage({
  params
}: {
  params: { id: string };
}) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const userId = (session.user as any).id;

  const teacher = await prisma.teacher.findUnique({
    where: { userId },
    select: { id: true, fullName: true }
  });
  if (!teacher) notFound();

  const assignment = await prisma.studentTeacherAssignment.findFirst({
    where: { teacherId: teacher.id, studentId: params.id, endedAt: null }
  });
  if (!assignment) notFound();

  const student = await prisma.student.findUnique({
    where: { id: params.id },
    include: {
      currentLevel: {
        include: { skills: { orderBy: { order: "asc" } } }
      },
      skillProgress: true,
      lessons: { orderBy: { lessonDate: "desc" }, take: 8 },
      assignments: {
        where: { endedAt: null },
        include: { teacher: { select: { fullName: true } } }
      }
    }
  });

  if (!student) notFound();

  const skills = student.currentLevel?.skills || [];
  const progressMap = new Map(student.skillProgress.map((p) => [p.skillId, p.status]));
  const mastered = skills.filter((s) => progressMap.get(s.id) === "MASTERED").length;
  const learning = skills.filter((s) => progressMap.get(s.id) === "LEARNING").length;
  const total = skills.length;
  const percent = total === 0 ? 0 : Math.round((mastered / total) * 100);
  const latest = student.lessons[0];

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center justify-between gap-3 mb-4 print:hidden">
        <Link
          href={`/teacher/students/${student.id}`}
          className="text-sm text-teal hover:underline"
        >
          ← 返回学生详情
        </Link>
        <PrintButton />
      </div>

      <div className="bg-white rounded-2xl shadow-lg overflow-hidden print:shadow-none print:rounded-none">
        {/* 报告头部 */}
        <div className="bg-primary text-white p-6 sm:p-8">
          <div className="flex items-center gap-4">
            <StudentAvatar
              src={student.avatarUrl}
              alt={student.fullName}
              className="w-16 h-16 sm:w-20 sm:h-20 shrink-0"
            />
            <div className="min-w-0">
              <div className="text-xs text-teal mb-1">游泳学习阶段报告</div>
              <h1 className="text-xl sm:text-2xl font-bold truncate">
                {student.fullName}
              </h1>
              <div className="text-sm text-breeze/80 mt-1">
                报告日期：{new Date().toLocaleDateString("zh-CN")}
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          {/* 等级与课时 */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-xl bg-breeze p-4 flex items-center gap-3">
              <LevelImage
                src={student.currentLevel?.imageUrl}
                alt={student.currentLevel?.animalName || "等级图片"}
                className="h-12 w-12"
              />
              <div>
                <div className="text-xs text-primary/60">当前等级</div>
                <div className="font-semibold text-primary">
                  {student.currentLevel
                    ? `${student.currentLevel.animalName}（Level ${student.currentLevel.order}）`
                    : "未指定"}
                </div>
              </div>
            </div>
            <div className="rounded-xl bg-breeze p-4">
              <div className="text-xs text-primary/60">直属老师</div>
              <div className="font-semibold text-primary">
                {student.assignments?.[0]?.teacher.fullName || "—"}
              </div>
            </div>
          </div>

          {/* 技能进度 */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h2 className="font-semibold text-primary">技能掌握进度</h2>
              <span className="text-sm text-primary/60">
                已掌握 {mastered}/{total}（{percent}%）
              </span>
            </div>
            <div className="h-3 w-full rounded-full bg-breeze overflow-hidden mb-3">
              <div
                className="h-full bg-teal transition-all"
                style={{ width: `${percent}%` }}
              />
            </div>
            {total === 0 ? (
              <p className="text-sm text-primary/60">暂无技能项。</p>
            ) : (
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {skills.map((skill) => {
                  const status = progressMap.get(skill.id) || "NOT_STARTED";
                  return (
                    <li
                      key={skill.id}
                      className="flex items-center justify-between rounded-lg border border-teal/20 px-3 py-2 text-sm"
                    >
                      <span className="text-primary">{skill.name}</span>
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full ${
                          status === "MASTERED"
                            ? "bg-teal text-primary"
                            : status === "LEARNING"
                            ? "bg-breeze text-primary border border-teal/40"
                            : "bg-primary/10 text-primary/60"
                        }`}
                      >
                        {STATUS_LABEL[status] || status}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
            <p className="mt-2 text-xs text-primary/50">
              学习中 {learning} 项，未开始 {Math.max(total - mastered - learning, 0)} 项。
            </p>
          </div>

          {/* 最近课程 */}
          <div>
            <h2 className="font-semibold text-primary mb-2">最近课程</h2>
            {student.lessons.length === 0 ? (
              <p className="text-sm text-primary/60">暂无课程记录。</p>
            ) : (
              <div className="space-y-2">
                {student.lessons.map((lesson) => (
                  <div
                    key={lesson.id}
                    className="rounded-lg border border-teal/15 p-3 text-sm"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                      <span className="text-primary/60 text-xs">
                        {new Date(lesson.lessonDate).toLocaleDateString("zh-CN")}
                        {lesson.startTime && lesson.endTime
                          ? `　${lesson.startTime}–${lesson.endTime}`
                          : ""}
                      </span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-breeze text-primary">
                        {attendanceLabel(lesson.attendance)}
                      </span>
                    </div>
                    <div className="text-primary">{lesson.content}</div>
                    {lesson.teacherComment && (
                      <div className="text-xs text-primary/60 mt-1">
                        评语：{lesson.teacherComment}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {latest?.nextGoal && (
            <div className="rounded-xl bg-breeze p-4">
              <div className="text-xs text-primary/60 mb-1">下一阶段目标</div>
              <div className="text-sm text-primary">{latest.nextGoal}</div>
            </div>
          )}

          <div className="pt-4 border-t border-teal/15 text-center text-xs text-primary/40">
            游泳教学管理平台 · 本报告由系统自动生成
          </div>
        </div>
      </div>
    </div>
  );
}