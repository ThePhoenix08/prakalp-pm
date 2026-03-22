import type { Role } from "@prisma/client";

export interface CreateUserDTO {
  name: string;
  email: string;
  passwordHash: string;
  role: Role
}

export interface AuthPayload {
  id: string;
  role: string;
}