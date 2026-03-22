import { errors } from "./errors/errors.ts"

export function assertUser(user: unknown): asserts user {
  if (!user) throw errors.unauthorized()
}

export function assertParam(value: unknown, name: string) {
  if (!value) throw errors.missingParams(name)
}

export function assertFound<T>(value: T | null, entity = "Resource"): T {
  if (!value) throw errors.notFound(entity)
  return value
}