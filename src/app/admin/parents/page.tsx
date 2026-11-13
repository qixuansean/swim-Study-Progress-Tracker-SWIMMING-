import Link from "next/link";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminParentsPage({
  searchParams
}: {
  searchParams: { q?: string };
}) {
  const q = searchParams.q?.trim() || "";

  const parents = await prisma.parent.findMany({
    where: q
      ? {
          OR: [
            { fullName: { contains: q } },
            { user: { email: { contains: q } } }
          ]
        }
      : undefined,
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { email: true, status: true } },
      children: { include: { student: true } }
    }
  });

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <h1 className="text-xl sm:text-2xl font-bold text-primary">家长管理</h1>
        <Link
          href="/admin/parents/new"
          className="bg-primary hover:bg-teal text-white text-sm px-4 py-2 rounded-lg transition"
        >
          + 创建家长
        </Link>
      </div>

      <form className="mb-4" action="/admin/parents">
        <input
          name="q"
          defaultValue={q}
          placeholder="搜索家长姓名或邮箱…"
          className="w-full max-w-md px-3 py-2 border border-teal/40 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal"
        />
      </form>

      {parents.length === 0 ? (
        <div className="bg-white rounded-xl p-6 shadow-sm text-sm text-primary/60">
          {q ? `没有找到匹配「${q}」的家长。` : "还没有家长。点击右上角「创建家长」开始。"}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="bg-breeze text-primary/80">
              <tr>
                <th className="text-left px-4 py-3">姓名</th>
                <th className="text-left px-4 py-3">邮箱</th>
                <th className="text-left px-4 py-3">关联孩子</th>
                <th className="text-left px-4 py-3">状态</th>
              </tr>
            </thead>
            <tbody>
              {parents.map((p) => (
                <tr key={p.id} className="border-t border-teal/10">
                  <td className="px-4 py-3">
                    <Link href={`/admin/parents/${p.id}`} className="text-teal hover:underline">
                      {p.fullName}
                    </Link>
                  </td>
                  <td className="px-4 py-3">{p.user.email}</td>
                  <td className="px-4 py-3">
                    {p.children.length === 0
                      ? "—"
                      : p.children.map((c) => c.student.fullName).join("、")}
                  </td>
                  <td className="px-4 py-3">{p.user.status === "ACTIVE" ? "启用" : "停用"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}