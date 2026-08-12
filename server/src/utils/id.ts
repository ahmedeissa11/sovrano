import { randomBytes } from 'node:crypto'

/** Convert a name into a URL-safe slug. */
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48)
}

/** Generate a short unique id, optionally prefixed by a slug. */
export function generateId(prefix?: string): string {
  const rand = randomBytes(5).toString('hex')
  return prefix ? `${prefix}-${rand}` : rand
}
