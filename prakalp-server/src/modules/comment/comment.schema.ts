import { z } from "zod";

export const createCommentSchema = z.object({
  text: z.string().min(1),
  taskId: z.string(),
});

export type CreateCommentInput = z.infer<typeof createCommentSchema>;

export const updateCommentSchema = z.object({
  text: z.string().min(1),
});

export type UpdateCommentInput = z.infer<typeof updateCommentSchema>;