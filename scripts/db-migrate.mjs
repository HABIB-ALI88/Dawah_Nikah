#!/usr/bin/env node
/**
 * Dawah Nikah — Database Migration & Seed Runner
 * Executes SQL migrations in `supabase/migrations/` followed by `supabase/seed.sql`
 * against the PostgreSQL database configured in `DATABASE_URL`.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import pg from 'pg'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, '..')

const databaseUrl = process.env.DATABASE_URL
if (!databaseUrl) {
  console.error('ERROR: DATABASE_URL environment variable is required.')
  console.error('Copy .env.example to .env.local and provide your Supabase Postgres connection string.')
  process.exit(1)
}

const migrationsDir = path.join(rootDir, 'supabase', 'migrations')
const seedPath = path.join(rootDir, 'supabase', 'seed.sql')

const client = new pg.Client({
  connectionString: databaseUrl,
  ssl: databaseUrl.includes('localhost') || databaseUrl.includes('127.0.0.1')
    ? false
    : { rejectUnauthorized: false },
})

async function run() {
  await client.connect()
  console.log('Connected to PostgreSQL.')

  await client.query(`
    create table if not exists public._dawah_nikah_migrations (
      filename text primary key,
      applied_at timestamptz not null default now()
    );
  `)

  const files = fs
    .readdirSync(migrationsDir)
    .filter((f) => f.endsWith('.sql'))
    .sort()

  for (const file of files) {
    const existing = await client.query(
      'select 1 from public._dawah_nikah_migrations where filename = $1',
      [file],
    )
    if (existing.rowCount && existing.rowCount > 0) {
      console.log(`Skipping already applied migration: ${file}`)
      continue
    }

    const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8')
    console.log(`Applying migration: ${file}...`)
    await client.query('begin')
    try {
      await client.query(sql)
      await client.query(
        'insert into public._dawah_nikah_migrations (filename) values ($1)',
        [file],
      )
      await client.query('commit')
      console.log(`Applied: ${file}`)
    } catch (err) {
      await client.query('rollback')
      console.error(`Failed applying ${file}:`, err)
      process.exit(1)
    }
  }

  if (process.argv.includes('--seed') && fs.existsSync(seedPath)) {
    console.log('Applying seed.sql...')
    const seedSql = fs.readFileSync(seedPath, 'utf8')
    await client.query(seedSql)
    console.log('Seed data applied.')
  }

  await client.end()
  console.log('Database migration run complete.')
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
