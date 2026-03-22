import type { Prisma } from "@prisma/client"
import type { UpdateProjectInput } from "./project.schema.ts"

export function mapUpdateProjectInput(input: UpdateProjectInput): Prisma.ProjectUpdateInput {
  const data: Prisma.ProjectUpdateInput = {}

  if (input.name) data.name = input.name
  if (input.description !== undefined) data.description = input.description
  if (input.startDate) data.startDate = new Date(input.startDate)
  if (input.endDate) data.endDate = new Date(input.endDate)
  if (input.status) data.status = input.status
  if (input.createdById) data.createdBy = { connect: { id: input.createdById } };

  return data
}