type Level = 'debug' | 'info' | 'warn' | 'error'

const ORDER: Record<Level, number> = { debug: 10, info: 20, warn: 30, error: 40 }

const configured = (process.env.LOG_LEVEL ?? 'info') as Level
const threshold = ORDER[configured] ?? ORDER.info

function log(level: Level, message: string, meta?: unknown) {
  if (ORDER[level] < threshold) return
  const ts = new Date().toISOString()
  const base = `[${ts}] ${level.toUpperCase()} ${message}`
  // eslint-disable-next-line no-console
  console[level === 'debug' ? 'log' : level](meta ? `${base}` : base, meta ?? '')
}

export const logger = {
  debug: (m: string, meta?: unknown) => log('debug', m, meta),
  info: (m: string, meta?: unknown) => log('info', m, meta),
  warn: (m: string, meta?: unknown) => log('warn', m, meta),
  error: (m: string, meta?: unknown) => log('error', m, meta),
}
