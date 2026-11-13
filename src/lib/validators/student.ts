import { z } from "zod";

export const createStudentSchema = z.object({
  fullName: z.string().min(1, "姓名不能为空").max(50),
  nickname: z.string().max(50).optional().nullable(),
  avatarUrl: z.string().max(500).optional().nullable(),
  birthDate: z.string().optional().nullable(),
  gender: z.enum(["M", "F"]).optional().nullable(),
  currentLevelId: z.string().optional().nullable()
});

export const updateStudentSchema = createStudentSchema.partial().extend({
  status: z.enum(["ACTIVE", "DISABLED"]).optional()
});

export type CreateStudentInput = z.infer<typeof createStudentSchema>;
export type UpdateStudentInput = z.infer<typeof updateStudentSchema>;