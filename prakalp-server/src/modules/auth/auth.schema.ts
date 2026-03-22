import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(2, "Name too short"),
  email: z.email("Invalid email"),
  password: z.string().min(6, "Password too short"),
  role: z.enum(["USER", "PROJECT_MANAGER", "ADMIN"]).optional()
});

export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(6)
});

export type LoginInput = z.infer<typeof loginSchema>;

export const changeRoleSchema = z.object({
  role: z.enum(["USER", "PROJECT_MANAGER", "ADMIN"])
})

export type ChangeRoleInput = z.infer<typeof changeRoleSchema>;

export const userQuerySchema = z.object({
  role: z.enum(["USER", "PROJECT_MANAGER", "ADMIN"]).optional(),
  email: z.string().optional(),
  name: z.string().optional()
});

export type UserQuery = z.infer<typeof userQuerySchema>;

export const bulkRoleUpdateSchema = z.object({
  userIds: z.array(z.string()),
  role: z.enum(["USER", "PROJECT_MANAGER", "ADMIN"])
});

export type BulkRoleUpdateInput = z.infer<typeof bulkRoleUpdateSchema>;

export const bulkUserDeleteSchema = z.object({
  userIds: z.array(z.string()),
});

export type BulkUserDeleteInput = z.infer<typeof bulkUserDeleteSchema>;