import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const levels = [
  { order: 1,  animalName: "小鸡",  englishName: "Chick",   stageGoal: "初步适应水环境",
    skills: ["水中呼吸", "面部入水", "扶边漂浮 5 秒"] },
  { order: 2,  animalName: "乌龟",  englishName: "Turtle",  stageGoal: "基础水中适应",
    skills: ["独立漂浮", "水中吐气", "扶边踢腿"] },
  { order: 3,  animalName: "青蛙",  englishName: "Frog",    stageGoal: "基础动作学习",
    skills: ["蛙泳腿", "蛙泳手", "呼吸节奏"] },
  { order: 4,  animalName: "企鹅",  englishName: "Penguin", stageGoal: "基础漂浮与协调",
    skills: ["仰漂", "俯漂", "转身"] },
  { order: 5,  animalName: "鸭子",  englishName: "Duck",    stageGoal: "基础游泳动作",
    skills: ["自由泳打腿", "自由泳划手", "侧呼吸"] },
  { order: 6,  animalName: "水獭",  englishName: "Otter",   stageGoal: "游泳动作协调",
    skills: ["自由泳完整配合", "蛙泳完整配合", "蹬壁出发"] },
  { order: 7,  animalName: "海豚",  englishName: "Dolphin", stageGoal: "游泳技巧提升",
    skills: ["蝶泳腿", "蝶泳手", "翻滚转身"] },
  { order: 8,  animalName: "鲨鱼",  englishName: "Shark",   stageGoal: "耐力与技术提升",
    skills: ["50 米自由泳", "50 米蛙泳", "踩水 1 分钟"] },
  { order: 9,  animalName: "章鱼",  englishName: "Octopus", stageGoal: "综合技能训练",
    skills: ["混合泳", "跳水", "水下转身"] },
  { order: 10, animalName: "鲸鱼",  englishName: "Whale",   stageGoal: "高阶技能与综合评估",
    skills: ["200 米混合泳", "救生技能", "综合评估"] }
];

async function main() {
  console.log("开始写入种子数据...");

  for (const lv of levels) {
    const img = `/animals/level-${String(lv.order).padStart(2, "0")}-${lv.englishName.toLowerCase()}.svg`;
    const level = await prisma.level.upsert({
      where: { order: lv.order },
      update: {
        animalName: lv.animalName,
        englishName: lv.englishName,
        emoji: "",
        stageGoal: lv.stageGoal,
        imageUrl: img
      },
      create: {
        order: lv.order,
        animalName: lv.animalName,
        englishName: lv.englishName,
        emoji: "",
        stageGoal: lv.stageGoal,
        imageUrl: img
      }
    });

    // 技能：用固定 id 保证幂等
    for (let i = 0; i < lv.skills.length; i++) {
      const skillId = `skill-lv${lv.order}-${i}`;
      await prisma.skill.upsert({
        where: { id: skillId },
        update: { name: lv.skills[i], levelId: level.id, order: i },
        create: {
          id: skillId,
          levelId: level.id,
          name: lv.skills[i],
          order: i
        }
      });
    }
  }
  console.log(`[OK] 已写入 ${levels.length} 个等级及其技能`);

  const adminEmail = "admin@swim.local";
  const adminPassword = "admin1234";
  const passwordHash = await bcrypt.hash(adminPassword, 10);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: { email: adminEmail, passwordHash, role: "ADMIN", status: "ACTIVE" }
  });
  console.log(`[OK] 默认管理员: ${adminEmail} / ${adminPassword}`);

  console.log("种子数据写入完成。");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });