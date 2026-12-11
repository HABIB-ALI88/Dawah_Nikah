# Dawah Nikah — Deployment & Production Checklist

## 1. Prerequisites

Before deploying to production:
- Formal organizational authorization obtained from **Dawah Movement** leadership.
- Supabase production project provisioned in **`ap-southeast-1` (Singapore)** (lowest latency for Bangladesh).
- All SQL migrations (`supabase/migrations/*.sql`) and `supabase/seed.sql` applied.
- Initial `super_admin` and vetted `moderator` accounts configured.
- Production SMTP provider configured in Supabase Auth.

---

## 2. Vercel Deployment

This application uses **TanStack Start + Nitro** with automatic Vercel preset detection (`vercel.json`).

### Environment Variables in Vercel Project Settings

Configure the following variables for **Production** (and separate staging values for **Preview**):

| Variable | Visibility | Purpose |
| :--- | :--- | :--- |
| `SUPABASE_URL` | Server | Supabase project URL |
| `SUPABASE_ANON_KEY` | Server | Supabase publishable/anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only (Encrypted) | Privileged media broker, audit logging, KYC purge |
| `APP_URL` | Server | Canonical `https://...` URL |
| `VITE_SUPABASE_URL` | Client + Build | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Client + Build | Supabase publishable/anon key |
| `VITE_APP_URL` | Client + Build | Canonical `https://...` URL |
| `DOCUMENT_HASH_PEPPER` | Server-only (Encrypted) | 32+ byte random hex for HMAC-SHA256 NID hashing |
| `CRON_SECRET` | Server-only (Encrypted) | Protects `/api/cron/maintenance` scheduled job |
| `RESEND_API_KEY` | Server-only (Optional) | Transactional guardian & proposal email alerts |
| `VITE_TURNSTILE_SITE_KEY` | Client (Optional) | Cloudflare Turnstile bot protection site key |
| `TURNSTILE_SECRET_KEY` | Server-only (Optional) | Turnstile verification secret |

### Build & Deploy Commands

- **Install Command:** `npm ci`
- **Build Command:** `npm run build`
- **Node.js Version:** `22.x` or `24.x`

### Automated Cron Maintenance

`vercel.json` schedules `/api/cron/maintenance` daily at `02:00 UTC` (`08:00 BST`):
- Purges expired KYC files from `verification-docs` after their 7-day retention window.
- Marks expired proposals (> 30 days) as `expired`.
- Cleans up old `rate_limit_events` rows (> 48 hours).

---

## 3. PWA & Future Capacitor Mobile Packaging

### PWA Verification
- Confirm `/manifest.webmanifest` loads with `200 OK` over HTTPS.
- Confirm Service Worker (`/sw.js`) caches only static shell assets and `/offline.html`, and uses `NetworkOnly` for `/api/*`, `*.supabase.co/*`, and authenticated routes.

### Future Capacitor Wrapper Steps
1. Add Capacitor dependencies (`@capacitor/core`, `@capacitor/cli`, `@capacitor/android`, `@capacitor/ios`, `@capacitor/app`, `@capacitor/preferences`).
2. Implement native `PlatformStorageAdapter` in `src/lib/platform/` backed by `@capacitor/preferences`.
3. Configure Universal Links (iOS) and App Links (Android) pointing `/auth/callback` to `org.dawahnikah.app://auth/callback`.

---

## 4. Production Launch Checklist

- [ ] `npm run typecheck` passes with 0 errors
- [ ] `npm run lint` passes with 0 errors
- [ ] `npm test` passes all unit & integration tests
- [ ] `npm run build` succeeds cleanly
- [ ] Supabase RLS verified enabled on all 16 tables
- [ ] Storage buckets `profile-photos` and `verification-docs` verified `public = false`
- [ ] Security headers (`HSTS`, `X-Frame-Options: DENY`, `nosniff`) active on Vercel
- [ ] `super_admin` & initial male/female moderators onboarded
- [ ] Organizational authorization statement verified on homepage & `/dawah-movement`
