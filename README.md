# Dawah Nikah

> **Proposed initiative under Dawah Movement (subject to formal organizational authorization).**  
> A **100% free**, privacy-first, guardian-assisted Muslim matrimonial platform exclusively for **Bangladesh**.

---

## Key Features

- **Public Website (Bilingual EN / বাংলা):** Landing page, Find Bride & Find Groom public-safe previews, How It Works, Islamic Guidelines, About Dawah Nikah, About Dawah Movement, Contact, Privacy Policy, Terms & Conditions.
- **Privacy-First Architecture:** Segregated `profile_private_details` PII vault, anti-contact-leak screening, private image buckets with EXIF stripping, blurred previews, and 90s signed URLs.
- **Guardian (Wali) Portal:** Invite guardians, manage ward biodatas, require guardian approval on proposals, and reveal guardian contacts first upon mutual consent.
- **Legal Age & Identity Verification:** Strict enforcement of Bangladesh legal marriage ages (**Groom 21+, Bride 18+**) at UI, Server Function, and PostgreSQL `CHECK` constraint levels, plus NID/Passport/Birth Certificate review and auto-purge retention.
- **Moderation & Admin Console:** Verification queue, profile & photo moderation, critical underage report escalation, user/guardian management, platform settings, and immutable audit logs.
- **PWA & Capacitor-Ready:** Installable Progressive Web App (`NetworkOnly` for all private/authenticated traffic) with platform adapter abstractions (`src/lib/platform/`) ready for Android/iOS Capacitor packaging.

---

## Tech Stack

- **Framework:** TanStack Start + TanStack Router + React 19 + TypeScript (strict)
- **Styling & Fonts:** Tailwind CSS v4, `Inter`, `Hind Siliguri` (Bengali), `JetBrains Mono`
- **Backend & Database:** Supabase (PostgreSQL + RLS, Auth, Private Storage)
- **Media & Validation:** `sharp` (EXIF strip + blur), `zod`
- **Deployment & PWA:** Vercel (Nitro preset) + `vite-plugin-pwa`
- **Testing & Quality:** Vitest, Testing Library, ESLint, Prettier

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Configure local environment (never commit .env.local)
cp .env.example .env.local

# 3. Apply Supabase migrations & Bangladesh location seed data
npm run db:seed

# 4. Run development server
npm run dev
```

### Verification Commands

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

---

## Documentation Index

- [DEVELOPMENT_PLAN.md](file:///e:/Desktop/Dawah_Nikah/DEVELOPMENT_PLAN.md) — Architecture, schema, roles, routes & roadmap
- [SUPABASE_SETUP.md](file:///e:/Desktop/Dawah_Nikah/SUPABASE_SETUP.md) — Database migrations, RLS, private storage & auth setup
- [SECURITY.md](file:///e:/Desktop/Dawah_Nikah/SECURITY.md) — Threat model, privacy invariants & retention controls
- [DEPLOYMENT.md](file:///e:/Desktop/Dawah_Nikah/DEPLOYMENT.md) — Vercel deployment, cron jobs & launch checklist
