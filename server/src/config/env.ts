import dotenv from 'dotenv'

dotenv.config()

function parsePort(value: string | undefined, fallback: number): number {
  const n = Number(value)
  return Number.isInteger(n) && n > 0 ? n : fallback
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  isProd: (process.env.NODE_ENV ?? 'development') === 'production',
  port: parsePort(process.env.PORT, 4000),
  logLevel: process.env.LOG_LEVEL ?? 'info',
  // Comma-separated list of allowed origins; empty = allow all (dev only).
  corsOrigins: (process.env.CORS_ORIGIN ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
} as const

/** Reserved for future phases — read here so secrets never leak into frontend code. */
export const secrets = {
  databaseUrl: process.env.DATABASE_URL ?? null,
  jwtSecret: process.env.JWT_SECRET ?? null,
  supabaseUrl: process.env.SUPABASE_URL ?? null,
  // Never expose to the frontend; never commit a real value.
  supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY ?? null,
} as const

/** Which persistence backend the repository factory will use. */
export const dbBackend: 'supabase' | 'memory' =
  secrets.supabaseUrl && secrets.supabaseServiceRoleKey ? 'supabase' : 'memory'
