# Dawah Nikah — Supabase Setup Guide

This guide covers configuring the Supabase PostgreSQL database, Authentication, Row-Level Security (RLS), and Private Storage buckets for **Dawah Nikah**.

---

## 1. Environment Configuration

Copy `.env.example` to `.env.local` (gitignored) and populate your Supabase project values from **Project Settings → API** and **Project Settings → Database**:

```env
SUPABASE_URL=https://<your-project-ref>.supabase.co
SUPABASE_ANON_KEY=<your-anon-or-publishable-key>
SUPABASE_SERVICE_ROLE_KEY=<your-service-role-key>
DATABASE_URL=postgresql://postgres:<your-db-password>@db.<your-project-ref>.supabase.co:5432/postgres
APP_URL=http://localhost:3000

VITE_SUPABASE_URL=https://<your-project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<your-anon-or-publishable-key>
VITE_APP_URL=http://localhost:3000

DOCUMENT_HASH_PEPPER=<generate-64-char-random-hex>
CRON_SECRET=<generate-32-char-random-hex>
```

> **Never commit `.env.local` or share `SUPABASE_SERVICE_ROLE_KEY` or `DATABASE_URL`.**

---

## 2. Applying Database Migrations & Seed Data

### Option A: Using the built-in Node Migration Script

```bash
# Set DATABASE_URL in your shell or load .env.local
node --env-file=.env.local scripts/db-migrate.mjs --seed
```

This executes in order:
1. `supabase/migrations/0001_enums_and_locations.sql` — Extensions, enums, biodata code sequence, `bd_locations`
2. `supabase/migrations/0002_core_tables.sql` — All 15 normalized tables, indexes, foreign keys, `CHECK` constraints (including Bangladesh legal marriage ages: Groom 21+, Bride 18+), and `updated_at` triggers
3. `supabase/migrations/0003_rls_and_functions.sql` — `SECURITY DEFINER` authorization helpers, column-level privilege restrictions on `accounts`, and strict RLS on every table
4. `supabase/migrations/0004_storage_and_triggers.sql` — Auth-to-account sync triggers, critical underage report escalation trigger, and private Storage buckets (`profile-photos`, `verification-docs`)
5. `supabase/seed.sql` — Official Bangladesh divisions, 64 districts, key upazilas, and initial `platform_settings`

### Option B: Manual Execution via Supabase SQL Editor

Run the SQL files sequentially inside **Supabase Dashboard → SQL Editor**:
1. `0001_enums_and_locations.sql`
2. `0002_core_tables.sql`
3. `0003_rls_and_functions.sql`
4. `0004_storage_and_triggers.sql`
5. `seed.sql`

---

## 3. Supabase Authentication Settings

In **Supabase Dashboard → Authentication → Providers → Email**:
- Enable **Email** provider.
- Enable **Confirm email** (`Enable email confirmations`).
- Set **Site URL** to your canonical domain (or `http://localhost:3000` for local dev).
- Add **Redirect URLs**:
  - `http://localhost:3000/auth/callback`
  - `http://localhost:3000/auth/reset-password`
  - `https://<your-vercel-domain>/auth/callback`
  - `https://<your-vercel-domain>/auth/reset-password`
- Configure **Custom SMTP** (e.g., Resend / Postmark with SPF & DKIM) before public launch so verification and guardian emails do not hit spam folders.

---

## 4. Private Storage Verification

Verify in **Supabase Dashboard → Storage**:
- `profile-photos` exists and **Public** is **OFF (`false`)**.
- `verification-docs` exists and **Public** is **OFF (`false`)**.

---

## 5. Creating the Initial `super_admin` Account

1. Register an account normally via `/auth/register` and verify its email.
2. Promote that specific account in the Supabase SQL Editor (only possible with direct SQL / privileged access):

```sql
update public.accounts
set role = 'super_admin',
    account_status = 'active',
    email_verified_at = coalesce(email_verified_at, now())
where email = 'authorized-admin@example.org';
```
