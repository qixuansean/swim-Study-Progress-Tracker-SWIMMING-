import Link from "next/link";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { StudentAvatar } from "@/components/ui/StudentAvatar";
import { LevelImage } from "@/components/ui/LevelImage";

export const dynamic = "force-dynamic";

export default async function ParentChildrenPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const parent = await prisma.parent.findUnique({
    where: { userId: (session.user as any).id },
    include: {
      children: { include: { student: { include: { currentLevel: true } } } }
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
      <h1 className="text-xl sm:text-2xl font-bold text-primary mb-6">我的孩子</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {parent.children.map((c) => (
          <Link
            key={c.student.id}
            href={`/parent/children/${c.student.id}`}
            className="bg-white rounded-xl p-5 shadow-sm hover:shadow-md transition"
          >
            <div className="flex items-center gap-3">
              <StudentAvatar
                src={c.student.avatarUrl}
                alt={c.student.fullName}
                className="w-20 h-20 shrink-0"
              />
              <LevelImage
                src={c.student.currentLevel?.imageUrl}
                alt={c.student.currentLevel?.animalName || "等级图片"}
                className="h-10 w-10 shrink-0"
              />
              <div>
                <div className="font-semibold text-primary">
                  {c.student.fullName}
                </div>
                <div className="text-xs text-primary/60">
                  {c.student.currentLevel?.animalName || "未指定等级"}
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}