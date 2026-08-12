/**
 * Arena-only helper: applies db/schema.sql to Supabase via the IPv4 connection
 * POOLER. The direct Postgres host (db.<ref>.supabase.co) is IPv6-only, which
 * this sandbox can't route, so we discover the project's pooler region and apply
 * the schema over IPv4. No secrets are printed.
 *
 *   npx tsx src/scripts/migrateSupabase.ts
 */
import dotenv from 'dotenv'

dotenv.config()

import fs from 'node:fs'
import path from 'node:path'
import { Client } from 'pg'

const directUrl = new URL(process.env.DATABASE_URL ?? '')
const password = directUrl.password
const ref = directUrl.hostname.split('.')[1] ?? ''
const sqlPath = path.resolve(process.cwd(), 'db', 'schema.sql')
const sql = fs.readFileSync(sqlPath, 'utf8')

const regions = [
  'us-east-1', 'us-east-2', 'us-west-1', 'us-west-2',
  'ca-central-1', 'sa-east-1', 'mx-central-1',
  'eu-west-1', 'eu-west-2', 'eu-west-3', 'eu-central-1', 'eu-central-2',
  'eu-north-1', 'eu-south-1', 'eu-south-2',
  'ap-south-1', 'ap-southeast-1', 'ap-southeast-2', 'ap-northeast-1', 'ap-northeast-2',
  'ap-northeast-3', 'ap-east-1',
  'me-south-1', 'me-central-1', 'af-south-1', 'il-central-1',
]
const ports = [5432, 6543] // session mode first (best for DDL), then transaction
const users = [`postgres.${ref}`, 'postgres']

async function tryConnect(host: string, port: number, user: string): Promise<Client> {
  const client = new Client({
    host,
    port,
    user,
    password,
    database: 'postgres',
    ssl: { rejectUnauthorized: false },
    connectionTimeoutMillis: 6000,
  })
  await client.connect()
  return client
}

async function main() {
  if (!password || !ref) {
    console.error('✗ Could not parse DATABASE_URL (need password + project ref).')
    process.exit(1)
  }

  for (const region of regions) {
    const host = `aws-0-${region}.pooler.supabase.com`
    process.stdout.write(`${region} … `)
    for (const port of ports) {
      for (const user of users) {
        let client: Client | null = null
        try {
          client = await tryConnect(host, port, user)
          console.log(`\n✓ Connected via ${user}@${host}:${port}`)
          console.log('Applying db/schema.sql (idempotent)…')
          await client.query(sql)
          const { rows } = await client.query(
            `select table_name from information_schema.tables where table_schema='public' order by table_name`,
          )
          console.log(`✓ Schema applied. Tables: ${rows.map((r) => r.table_name).join(', ')}`)
          await client.end()
          process.exit(0)
        } catch {
          if (client) {
            try {
              await client.end()
            } catch {
              /* ignore */
            }
          }
          // try next combo silently
        }
      }
    }
    console.log('no')
  }

  console.error('\n✗ Could not connect to any Supabase pooler region over IPv4.')
  console.error('  As a fallback, paste db/schema.sql into the Supabase SQL Editor and click Run.')
  process.exit(1)
}

main()
