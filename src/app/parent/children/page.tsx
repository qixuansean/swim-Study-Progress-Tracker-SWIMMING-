import Link from "next/link";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { StudentAvatar } from "@/components/ui/StudentAvatar";
import { LevelImage } from "@/components/ui/LevelImage";

export const dynamic = "force-dynamic";

export default async function ParentChildrenPage({
  searchParams
}: {
  searchParams: { q?: string };
}) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const q = searchParams.q?.trim() || "";
  const parent = await prisma.parent.findUnique({
    where: { userId: (session.user as any).id },
    include: {
      children: { include: { student: { include: { currentLevel: true } } } }
    }
  });

  const children = parent?.children || [];
  const filtered = q
    ? children.filter((c) => c.student.fullName.includes(q) || (c.student.nickname || "").includes(q))
    : children;

  return (
    <div>
      <h1 className="text-xl sm:text-2xl font-bold text-primary mb-6">我的孩子</h1>

      <form className="mb-4" action="/parent/children">
        <input
          name="q"
          defaultValue={q}
          placeholder="搜索孩子姓名…"
          className="w-full max-w-md px-3 py-2 border border-teal/40 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal"
        />
      </form>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-xl p-6 shadow-sm text-sm text-primary/60">
          {q ? `没有找到匹配「${q}」的孩子。` : "还没有关联孩子。"}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((c) => (
            <Link
              key={c.student.id}
              href={`/parent/children/${c.student.id}`}
              className="bg-white rounded-xl p-5 shadow-sm hover:shadow-md transition"
            >
              <div className="flex items-center gap-3">
                <StudentAvatar
                  src={c.student.avatarUrl}
                  alt={c.student.fullName}
                  className="w-14 h-14 shrink-0"
                />
                <LevelImage
                  src={c.student.currentLevel?.imageUrl}
                  alt={c.student.currentLevel?.animalName || "等级图片"}
                  className="h-9 w-9 shrink-0"
                />
                <div>
                  <div className="font-semibold text-primary">{c.student.fullName}</div>
                  <div className="text-xs text-primary/60">
                    {c.student.currentLevel?.animalName || "未指定等级"}
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}