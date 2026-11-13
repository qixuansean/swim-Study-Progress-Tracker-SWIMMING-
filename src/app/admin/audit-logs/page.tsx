import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

const actionLabels: Record<string, string> = {
  LEVEL_CHANGE: "等级修改",
  TEACHER_REASSIGN: "老师转派",
  TEACHER_UPDATE: "更新老师",
  LESSON_EDIT: "课程记录",
  ACCOUNT_DISABLE: "账号停用",
  STUDENT_CREATE: "创建学生",
  STUDENT_UPDATE: "更新学生",
  STUDENT_DISABLE: "停用学生",
  PARENT_LINK: "关联家长",
  PARENT_UNLINK: "解除关联",
  PARENT_UPDATE: "更新家长",
  LEVEL_REQUEST_APPROVE: "批准升级",
  LEVEL_REQUEST_REJECT: "拒绝升级"
};

export default async function AdminAuditLogsPage() {
  const logs = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 200,
    include: { actor: { select: { email: true, role: true } } }
  });

  return (
    <div>
      <h1 className="text-xl sm:text-2xl font-bold text-primary mb-6">审计日志</h1>

      {logs.length === 0 ? (
        <div className="bg-white rounded-xl p-6 shadow-sm text-sm text-primary/60">
          暂无操作记录。
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-breeze text-primary/80">
              <tr>
                <th className="text-left px-4 py-3">时间</th>
                <th className="text-left px-4 py-3">操作人</th>
                <th className="text-left px-4 py-3">动作</th>
                <th className="text-left px-4 py-3">对象</th>
                <th className="text-left px-4 py-3">详情</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((l) => (
                <tr key={l.id} className="border-t border-teal/10">
                  <td className="px-4 py-3 text-xs text-primary/60 whitespace-nowrap">
                    {new Date(l.createdAt).toLocaleString("zh-CN")}
                  </td>
                  <td className="px-4 py-3 text-xs">{l.actor.email}</td>
                  <td className="px-4 py-3">
                    {actionLabels[l.action] || l.action}
                  </td>
                  <td className="px-4 py-3 text-xs text-primary/60">
                    {l.targetType} / {l.targetId.slice(0, 8)}…
                  </td>
                  <td className="px-4 py-3 text-xs text-primary/60 max-w-xs truncate">
                    {l.detail ? JSON.stringify(l.detail) : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}