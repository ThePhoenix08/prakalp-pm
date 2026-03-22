import type { Prisma } from "@prisma/client"
import type { UpdateTaskInput } from "./task.schema.ts"

export function mapUpdateTaskInput(input: UpdateTaskInput): Prisma.TaskUpdateInput {
  const data: Prisma.TaskUpdateInput = {}

  if (input.title) data.title = input.title
  if (input.description !== undefined) data.description = input.description
  if (input.priority) data.priority = input.priority
  if (input.status) data.status = input.status
  if (input.dueDate) data.dueDate = new Date(input.dueDate)

  if (input.assignedToId) {
    data.assignedTo = {
      connect: { id: input.assignedToId }
    }
  }

  return data
}