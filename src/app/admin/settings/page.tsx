import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const [levelCount, skillCount] = await Promise.all([
    prisma.level.count(),
    prisma.skill.count()
  ]);

  return (
    <div>
      <h1 className="text-xl sm:text-2xl font-bold text-primary mb-6">平台设置</h1>

      <div className="bg-white rounded-xl p-6 shadow-sm space-y-4 max-w-2xl">
        <h2 className="font-semibold text-primary">信息</h2>

        <dl className="space-y-3 text-sm">
          <div className="flex justify-between border-b border-teal/10 pb-2">
            <dt className="text-primary/60">平台名称</dt>
            <dd className="text-primary">游泳教学管理平台</dd>
          </div>
          <div className="flex justify-between border-b border-teal/10 pb-2">
            <dt className="text-primary/60">英文名称</dt>
            <dd className="text-primary">Swimming Learning Management System</dd>
          </div>
          <div className="flex justify-between border-b border-teal/10 pb-2">
            <dt className="text-primary/60">默认语言</dt>
            <dd className="text-primary">中文（简体）</dd>
          </div>
          <div className="flex justify-between border-b border-teal/10 pb-2">
            <dt className="text-primary/60">等级数量</dt>
            <dd className="text-primary">{levelCount}</dd>
          </div>
          <div className="flex justify-between border-b border-teal/10 pb-2">
            <dt className="text-primary/60">技能数量</dt>
            <dd className="text-primary">{skillCount}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-primary/60">家长自助注册</dt>
            <dd className="text-primary">未开放</dd>
          </div>
        </dl>

        <p className="text-xs text-primary/40 pt-2">
          可编辑的平台设置将在后续版本中开放。
        </p>
      </div>
    </div>
  );
}