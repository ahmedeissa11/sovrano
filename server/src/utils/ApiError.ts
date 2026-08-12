/** Application error carrying an HTTP status, a stable code, and optional details. */
export class ApiError extends Error {
  readonly statusCode: number
  readonly code: string
  readonly details?: unknown

  constructor(statusCode: number, code: string, message: string, details?: unknown) {
    super(message)
    this.statusCode = statusCode
    this.code = code
    this.details = details
    Object.setPrototypeOf(this, ApiError.prototype)
  }

  static badRequest(message: string, details?: unknown) {
    return new ApiError(400, 'BAD_REQUEST', message, details)
  }

  static unauthorized(message = 'Authentication required.') {
    return new ApiError(401, 'UNAUTHORIZED', message)
  }

  static forbidden(message = 'Admin access required.') {
    return new ApiError(403, 'FORBIDDEN', message)
  }

  static notFound(message: string) {
    return new ApiError(404, 'NOT_FOUND', message)
  }

  static conflict(message: string) {
    return new ApiError(409, 'CONFLICT', message)
  }

  static unprocessable(message: string, details?: unknown) {
    return new ApiError(422, 'UNPROCESSABLE_ENTITY', message, details)
  }

  static internal(message = 'Internal server error') {
    return new ApiError(500, 'INTERNAL_ERROR', message)
  }
}
