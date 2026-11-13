import Link from "next/link";
import { prisma } from "@/lib/db";
import { LevelImage } from "@/components/ui/LevelImage";

export const dynamic = "force-dynamic";

export default async function AdminLevelsPage() {
  const levels = await prisma.level.findMany({
    orderBy: { order: "asc" },
    include: { _count: { select: { students: true } } }
  });

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl sm:text-2xl font-bold text-primary">等级管理</h1>
        <p className="text-sm text-primary/60 mt-1">
          十个动物等级，点击可编辑名称、图片、学习目标与升级条件。
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {levels.map((lv) => (
          <Link
            key={lv.id}
            href={`/admin/levels/${lv.id}`}
            className="bg-white rounded-xl p-5 shadow-sm hover:shadow-md transition"
          >
            <div className="flex items-center gap-3 mb-2">
              <LevelImage
                src={lv.imageUrl}
                alt={lv.animalName}
                className="h-12 w-12 shrink-0"
              />
              <div>
                <div className="text-xs text-primary/40">Level {lv.order}</div>
                <div className="font-semibold text-primary">
                  {lv.animalName}
                </div>
                <div className="text-xs text-primary/60">{lv.englishName}</div>
              </div>
            </div>
            <div className="text-sm text-primary/80 mt-2">{lv.stageGoal}</div>
            <div className="mt-3 flex items-center justify-between text-xs text-primary/40">
              <span>{lv._count.students} 名学生</span>
              <span>{lv.isActive ? "启用" : "停用"}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}