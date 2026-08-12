/**
 * Applies the database schema (db/schema.sql) to Supabase/PostgreSQL over a
 * direct connection (DATABASE_URL). Lets the schema be applied from Arena
 * without using the Supabase SQL Editor.
 *
 *   npm run db:migrate
 *
 * The schema is idempotent (IF NOT EXISTS / OR REPLACE), so this is safe to run
 * repeatedly. It never drops existing tables or data.
 */
import dotenv from 'dotenv'

dotenv.config()

import fs from 'node:fs'
import path from 'node:path'
import { Client } from 'pg'

const REQUIRED_TABLES = ['products', 'product_images', 'customers', 'orders', 'order_items']

async function main() {
  const connectionString = process.env.DATABASE_URL
  if (!connectionString) {
    console.error('✗ DATABASE_URL is not set in server/.env')
    process.exit(1)
  }

  const schemaPath = path.resolve(process.cwd(), 'db', 'schema.sql')
  if (!fs.existsSync(schemaPath)) {
    console.error(`✗ Schema file not found: ${schemaPath}`)
    process.exit(1)
  }
  const sql = fs.readFileSync(schemaPath, 'utf8')

  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false },
    connectionTimeoutMillis: 20000,
  })

  try {
    console.log('Connecting to the database…')
    await client.connect()
    console.log('Applying db/schema.sql (idempotent)…')
    await client.query(sql)

    const { rows } = await client.query(
      `select table_name from information_schema.tables
       where table_schema = 'public' and table_name = ANY($1::text[])`,
      [REQUIRED_TABLES],
    )
    const found = new Set(rows.map((r: { table_name: string }) => r.table_name))
    const missing = REQUIRED_TABLES.filter((t) => !found.has(t))

    console.log(`\n✓ Migration complete. Tables present: ${[...found].join(', ')}.`)
    if (missing.length > 0) {
      console.error(`✗ Missing tables: ${missing.join(', ')}`)
      process.exit(1)
    }

    const fnCheck = await client.query(
      `select routine_name from information_schema.routines
       where routine_schema = 'public' and routine_name = 'create_order'`,
    )
    console.log(`create_order RPC: ${fnCheck.rowCount && fnCheck.rowCount > 0 ? 'present' : 'MISSING'}`)
    process.exit(0)
  } catch (err) {
    console.error('✗ Migration failed:', err instanceof Error ? err.message : err)
    process.exit(1)
  } finally {
    try {
      await client.end()
    } catch {
      /* ignore */
    }
  }
}

main()
