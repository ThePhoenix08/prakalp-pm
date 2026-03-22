import { z } from "zod";

export const createProjectSchema = z.object({
  name: z.string().min(1),
  description: z.string().nullable(),
  startDate: z.iso.datetime(),
  endDate: z.iso.datetime()
});

export type CreateProjectInput = z.infer<typeof createProjectSchema>;

export const updateProjectSchema = z.object({
  name: z.string().min(1).optional(),
  description: z.string().nullable().optional(),
  startDate: z.iso.datetime().optional(),
  endDate: z.iso.datetime().optional(),
  status: z.enum(["PLANNED", "ACTIVE", "COMPLETED"]).optional(),
  createdById: z.uuid().optional()
});

export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;

export const addMemberSchema = z.object({
  userId: z.uuid(),
})
export type AddMemberInput = z.infer<typeof addMemberSchema>;

export const bulkAddMembersSchema = z.object({
  userIds: z.array(z.string())
});
export type BulkAddMembersInput = z.infer<typeof bulkAddMembersSchema>