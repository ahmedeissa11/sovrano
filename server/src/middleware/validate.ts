import type { NextFunction, Request, Response, RequestHandler } from 'express'
import type { ZodSchema, ZodError } from 'zod'
import { ApiError } from '../utils/ApiError'

type Target = 'body' | 'query' | 'params'

interface ValidateOptions {
  body?: ZodSchema
  query?: ZodSchema
  params?: ZodSchema
}

function formatError(error: ZodError) {
  return error.issues.map((issue) => ({
    path: issue.path.join('.'),
    message: issue.message,
  }))
}

/** Validates request body/query/params against Zod schemas. */
export function validate(options: ValidateOptions): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction) => {
    try {
      ;(Object.keys(options) as Target[]).forEach((target) => {
        const schema = options[target]
        if (!schema) return
        const parsed = schema.parse(req[target])
        req[target] = parsed
      })
      next()
    } catch (err) {
      if (err && typeof err === 'object' && 'issues' in err) {
        next(ApiError.badRequest('One or more fields are invalid.', formatError(err as ZodError)))
      } else {
        next(err)
      }
    }
  }
}
