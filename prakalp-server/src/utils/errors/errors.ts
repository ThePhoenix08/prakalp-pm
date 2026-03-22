import { AppError } from "./AppError.ts"

export const errors = {
  unauthorized(message = "User not authenticated.") {
    return new AppError(message, 401, "NOT_AUTHENTICATED")
  },

  forbidden(message = "You do not have permission to perform this action.") {
    return new AppError(message, 403, "NOT_ENOUGH_ACCESS")
  },

  notFound(entity = "Resource", message?: string) {
    return new AppError(
      message ?? `${entity} not found.`,
      404,
      "NOT_FOUND"
    )
  },

  badRequest(message = "Bad request.") {
    return new AppError(message, 400, "BAD_REQUEST")
  },

  missingParams(param = "id") {
    return new AppError(
      `Missing required parameter: ${param}`,
      400,
      "PARAMS_MISSING"
    )
  }
}