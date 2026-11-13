# 游泳教学管理平台 (Swimming Learning Management System)

家长 / 老师 / 管理员三角色的游泳学习进度管理平台，采用十个动物等级系统。

## 技术栈
- Next.js 14 (App Router) + TypeScript
- Tailwind CSS
- PostgreSQL + Prisma
- NextAuth.js

## 本地启动
1. `npm install`
2. 复制 `.env.example` 为 `.env.local` 并填入 `DATABASE_URL`、`NEXTAUTH_SECRET`
3. `npx prisma migrate dev`
4. `npm run db:seed`
5. `npm run dev`