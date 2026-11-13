import Link from "next/link";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { StudentAvatar } from "@/components/ui/StudentAvatar";
import { LevelImage } from "@/components/ui/LevelImage";

export const dynamic = "force-dynamic";

export default async function ParentDashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const userId = (session.user as any).id;
  const parent = await prisma.parent.findUnique({
    where: { userId },
    include: {
      children: {
        include: {
          student: {
            include: {
              currentLevel: true,
              assignments: {
                where: { endedAt: null },
                include: { teacher: true }
              },
              lessons: { orderBy: { lessonDate: "desc" }, take: 1 }
            }
          }
        }
      }
    }
  });

  if (!parent || parent.children.length === 0) {
    return (
      <div className="bg-white rounded-xl p-6 shadow-sm text-sm text-primary/60">
        还没有关联孩子。请联系管理员关联。
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-xl sm:text-2xl font-bold text-primary mb-6">孩子学习主页</h1>

      <div className="space-y-4">
        {parent.children.map((c) => {
          const s = c.student;
          const lastLesson = s.lessons?.[0];
          return (
            <div key={s.id} className="bg-white rounded-xl p-6 shadow-sm">
              <div className="flex items-center gap-4 mb-4">
                <StudentAvatar
                  src={s.avatarUrl}
                  alt={s.fullName}
                  className="w-16 h-16 shrink-0"
                />
                <div>
                  <div className="text-lg font-semibold text-primary">
                    {s.fullName}
                  </div>
                  <div className="text-sm text-primary/60 flex items-center gap-2">
                    当前等级：
                    <LevelImage
                      src={s.currentLevel?.imageUrl}
                      alt={s.currentLevel?.animalName || "等级图片"}
                      className="h-7 w-7"
                    />
                    {s.currentLevel
                      ? `${s.currentLevel.animalName}（Level ${s.currentLevel.order}）`
                      : "未指定"}
                  </div>
                  <div className="text-sm text-primary/60">
                    直属老师：
                    {s.assignments?.[0]?.teacher.fullName || "未分配"}
                  </div>
                </div>
              </div>

              {lastLesson ? (
                <div className="border-t border-teal/10 pt-4">
                  <div className="text-xs text-primary/40 mb-2">
                    最近一次课程（
                    {new Date(lastLesson.lessonDate).toLocaleDateString("zh-CN")}
                    ）
                  </div>
                  <dl className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                    <div>
                      <dt className="text-primary/60">学习内容</dt>
                      <dd className="text-primary">{lastLesson.content}</dd>
                    </div>
                    <div>
                      <dt className="text-primary/60">本次表现</dt>
                      <dd className="text-primary">
                        {lastLesson.learningStatus || "—"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-primary/60">需要加强</dt>
                      <dd className="text-primary">
                        {lastLesson.needImprove || "—"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-primary/60">下次目标</dt>
                      <dd className="text-primary">
                        {lastLesson.nextGoal || "—"}
                      </dd>
                    </div>
                  </dl>
                </div>
              ) : (
                <div className="text-sm text-primary/60 border-t border-teal/10 pt-4">
                  还没有课程记录。
                </div>
              )}

              <div className="mt-4 flex gap-3">
                <Link
                  href={`/parent/children/${s.id}`}
                  className="text-sm text-teal hover:underline"
                >
                  查看档案
                </Link>
                <Link
                  href={`/parent/children/${s.id}/progress`}
                  className="text-sm text-teal hover:underline"
                >
                  学习进度
                </Link>
                <Link
                  href={`/parent/children/${s.id}/history`}
                  className="text-sm text-teal hover:underline"
                >
                  历史课程
                </Link>
                <Link
                  href={`/parent/children/${s.id}/levels`}
                  className="text-sm text-teal hover:underline"
                >
                  等级变化
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}