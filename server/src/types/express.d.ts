import type { User } from '@supabase/supabase-js'

// Allow handlers to read the authenticated admin user attached by the auth middleware.
declare module 'express-serve-static-core' {
  interface Request {
    adminUser?: User
  }
}

export {}
