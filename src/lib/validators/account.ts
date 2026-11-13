import { z } from "zod";

export const createTeacherSchema = z.object({
  email: z.string().email("邮箱格式不正确"),
  password: z.string().min(6, "密码至少 6 位"),
  fullName: z.string().min(1, "姓名不能为空").max(50),
  phone: z.string().max(30).optional().nullable(),
  bio: z.string().max(500).optional().nullable(),
  minLevelOrder: z.number().int().min(1).max(10).optional().nullable(),
  maxLevelOrder: z.number().int().min(1).max(10).optional().nullable()
});

export const createParentSchema = z.object({
  email: z.string().email("邮箱格式不正确"),
  password: z.string().min(6, "密码至少 6 位"),
  fullName: z.string().min(1, "姓名不能为空").max(50),
  phone: z.string().max(30).optional().nullable()
});

export const assignTeacherSchema = z.object({
  teacherId: z.string().min(1),
  isPrimary: z.boolean().optional()
});