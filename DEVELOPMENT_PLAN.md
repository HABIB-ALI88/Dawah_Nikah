# Dawah Nikah — Production Architecture & Development Plan

> **Initiative Status:** Proposed initiative under **Dawah Movement**, subject to formal organizational authorization prior to public launch.  
> **Repository Inspection Status:** Verified empty workspace (`E:\Desktop\Dawah_Nikah` contains 0 files and no initialized Git repository). No existing application code was found.

---

## 1. Executive Summary & Core Constraints

**Dawah Nikah** is a completely free, privacy-first Muslim matrimonial platform exclusively serving Bangladesh. It is designed around Islamic marriage ethics (Nikah), active **guardian (Wali / family)** participation, strict identity and age verification, and zero public exposure of personal contact details or private photographs.

### Non-Negotiable Product & Security Invariants

| Requirement | Architectural Enforcement |
| :--- | :--- |
| **Bangladesh Only** | Registration requires Bangladesh eligibility attestation, Bangladesh division/district/upazila residency or origin metadata, and `+880` phone verification (for contact/guardian verification). |
| **Muslim Matrimony Only** | Mandatory faith attestation during onboarding; Islamic practice & Nikah-oriented biodata schema; strict prohibition of casual/dating features. |
| **100% Free Forever** | No payment gateways, subscriptions, boosted profiles, or paid contact unlocks. UI includes explicit anti-fraud notices warning users never to pay intermediaries. |
| **No Underage Registrations** | Hard database `CHECK` constraints, server-side DOB validation (minimum 18 years floor, plus Bangladesh legal marriage age enforcement: **21+ for grooms, 18+ for brides** under the Child Marriage Restraint Act 2017), and mandatory NID/birth-record verification before profile publication. |
| **No Public Contact Exposure** | Personal identifiers (full legal name, phone, WhatsApp, email, exact address) live in an isolated `profile_private_details` table inaccessible via public or browse queries; shared only via explicit mutual proposal acceptance + guardian approval (`contact_unlocks`). |
| **No Public Photo URLs** | Profile photos and verification documents are stored in **private** Supabase Storage buckets (`public = false`). Zero `getPublicUrl()` calls. Access is mediated by server-side authorization and short-lived signed URLs or server-generated blurred previews. |
| **Guardian Participation** | First-class `guardian` account role and `guardian_links` relationship allowing a Wali/family representative to co-manage a ward's profile and approve/vet proposals. |

---

## 2. Brand & Design System Specification

### 2.1 Color Palette

| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--color-brand-primary` | `#174A83` | Primary buttons, active navigation, key interactive accents, verified badges |
| `--color-brand-navy` | `#102C4E` | Headers, dark surfaces, high-contrast typography, footer, sidebar chrome |
| `--color-brand-royal` | `#2867A8` | Hover states, secondary interactive links, focus rings, highlight borders |
| `--color-brand-light` | `#EAF3FC` | Soft cards, info banners, selected filter chips, guardian badges, subtle section tints |
| `--color-surface-white` | `#FFFFFF` | Primary page canvas, cards, form inputs |

**Semantic Extensions (Accessible WCAG AA):**
- Success / Verified: `#15803D` (text/icon) on `#DCFCE7` (surface)
- Warning / Pending Review: `#B45309` on `#FEF3C7`
- Danger / Rejected / Report: `#B91C1C` on `#FEE2E2`
- Neutral Slate Borders & Muted Copy: `#E2E8F0` (borders), `#475569` (secondary text), `#0F172A` (body ink)

### 2.2 Typography

- **Primary UI & Body Font:** `Inter` (`@fontsource-variable/inter` self-hosted for zero external font flicker, strict privacy, and offline PWA reliability)
- **Technical / Identifier Font:** `JetBrains Mono` (`@fontsource-variable/jetbrains-mono` for Biodata IDs such as `DN-BD-04821`, verification reference numbers, OTP/audit timestamps, and admin moderation logs)
- **Future Bilingual Readiness (EN / BN):** CSS font stack structured to append `Noto Sans Bengali` cleanly without altering layout metrics when Bangla localization is introduced.

---

## 3. High-Level System Architecture

Dawah Nikah uses a **full-stack TypeScript monorepo-ready modular monolith** built on **TanStack Start** (React 19 + TanStack Router + Nitro/Vite SSR) deployed to **Vercel**, backed by **Supabase** (PostgreSQL + RLS + Auth + Private Storage).

```mermaid
flowchart TB
    subgraph Clients["Client Surfaces"]
        Web["Web Browser (SSR + Hydration)"]
        PWA["Installed PWA (Service Worker Shell)"]
        Cap["Future Capacitor App (Android / iOS)"]
    end

    subgraph Vercel["Vercel Edge & Fluid Compute"]
        Nitro["TanStack Start / Nitro Runtime"]
        SSR["Route Loaders & beforeLoad Guards"]
        ServerFn["Server Functions (createServerFn) & API Routes"]
        ImgProxy["Server Photo/Blur & Signed-URL Broker"]
    end

    subgraph Supabase["Supabase Platform"]
        Auth["Supabase Auth (Email/Password, Phone OTP)"]
        PG["PostgreSQL + Row-Level Security (RLS)"]
        Storage["Private Storage Buckets\n(profile-photos, verification-docs)"]
    end

    Web --> Nitro
    PWA --> Nitro
    Cap -->|HTTPS API + Bearer Token| ServerFn
    Nitro --> SSR
    Nitro --> ServerFn
    Nitro --> ImgProxy
    SSR --> Auth
    ServerFn --> Auth
    ServerFn --> PG
    ImgProxy --> Storage
    ServerFn --> Storage
```

### 3.1 Key Architectural Decisions

1. **Server-Mediated Sensitive Operations:**
   While Supabase RLS enforces strict database-level authorization as the ultimate defense-in-depth boundary, sensitive flows (verification document uploads/reviews, photo signed-URL issuance, contact unlock transactions, underage enforcement, rate limiting, and audit logging) execute inside **TanStack Start Server Functions (`createServerFn`)** and dedicated HTTP API endpoints (`src/routes/api/*`).
2. **Dual-Layer Security (App + Database):**
   - Route `beforeLoad` guards handle UX redirects and SSR hydration context.
   - Server Functions independently re-verify `supabase.auth.getUser()` and account status before touching data.
   - PostgreSQL RLS policies ensure that even direct Supabase client queries can never leak private fields, private photos, or unverified profiles.
3. **Modular Feature Architecture:**
   Domain logic is isolated inside `src/features/<domain>` rather than scattered across route files, keeping UI, validation schemas, and server queries decoupled and easily testable.

### 3.2 Proposed Directory Structure

```text
dawah-nikah/
├── public/
│   ├── icons/                      # PWA & Capacitor app icons
│   ├── manifest.webmanifest        # PWA manifest (or generated via vite-plugin-pwa)
│   └── offline.html                # Safe static offline fallback (no user data)
├── supabase/
│   ├── config.toml                 # Local Supabase CLI config
│   ├── migrations/                 # Versioned SQL migrations (tables, constraints, RLS, triggers)
│   └── seed.sql                    # Bangladesh divisions/districts/upazilas reference data
├── src/
│   ├── routes/                     # TanStack Router file-based routes
│   │   ├── __root.tsx              # Root HTML shell, fonts, theme, PWA registration
│   │   ├── index.tsx               # Public landing page
│   │   ├── (public)/               # Guidelines, Privacy, Terms, Proposed Initiative notice
│   │   ├── auth/                   # Login, Register, Callback, Verify
│   │   ├── _app/                   # Authenticated user layout (beforeLoad auth guard)
│   │   │   ├── dashboard.tsx
│   │   │   ├── onboarding.tsx
│   │   │   ├── browse.tsx
│   │   │   ├── profiles.$biodataCode.tsx
│   │   │   ├── proposals.tsx
│   │   │   ├── guardian.tsx
│   │   │   └── settings/
│   │   ├── _admin/                 # Moderator & Admin layout (role-guarded)
│   │   │   ├── admin.index.tsx
│   │   │   ├── admin.verifications.tsx
│   │   │   ├── admin.profiles.tsx
│   │   │   ├── admin.reports.tsx
│   │   │   ├── admin.users.tsx
│   │   │   └── admin.audit-logs.tsx
│   │   └── api/                    # HTTP endpoints (health, media broker, Capacitor API parity)
│   ├── features/
│   │   ├── auth/                   # Auth schemas, server functions, role guards
│   │   ├── profiles/               # Biodata CRUD, validation, location helpers
│   │   ├── guardian/               # Wali linking, ward management, approval workflows
│   │   ├── verification/           # ID/guardian attestation submission & review
│   │   ├── matching/               # Browse filters, shortlist, proposals, contact unlocks
│   │   ├── safety/                 # Blocking, reporting, anti-abuse rate limits
│   │   └── moderation/             # Admin queues, audit logging, account actions
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.ts           # Browser / Capacitor Supabase client
│   │   │   ├── server.ts           # SSR cookie-aware Supabase client
│   │   │   └── admin.ts            # Service-role client (strictly server-only, audited)
│   │   ├── platform/               # Web / PWA / Capacitor capability adapters
│   │   ├── validation/             # Shared Zod schemas (BD phone, age, biodata)
│   │   └── security/               # Rate limiter, Turnstile verification, CSP helpers
│   ├── components/
│   │   ├── ui/                     # Reusable accessible primitives styled with Tailwind
│   │   ├── layout/                 # Navbar, Mobile Bottom Nav, Admin Sidebar
│   │   └── brand/                  # Logo, Initiative Disclaimer Banner, Verified Badges
│   ├── styles/
│   │   └── app.css                 # Tailwind CSS + brand design tokens
│   ├── router.tsx                  # TanStack Router setup
│   └── client.tsx / ssr.tsx        # TanStack Start entrypoints
├── tests/
│   ├── unit/                       # Zod rules, age/eligibility checks, RLS logic helpers
│   └── integration/                # Server function & RLS policy verification tests
├── vite.config.ts
├── tsconfig.json
├── vercel.json                     # Security headers, caching rules
└── DEVELOPMENT_PLAN.md
```

---

## 4. Database Schema & Entity Relationships

All tables reside in PostgreSQL (`public` schema unless otherwise noted), use `UUID` primary keys (`gen_random_uuid()`), include `created_at` and `updated_at` (`TIMESTAMPTZ`), and enforce **Row-Level Security (RLS)** by default (`ALTER TABLE ... ENABLE ROW LEVEL SECURITY`).

### 4.1 Entity-Relationship Diagram

```mermaid
erDiagram
    ACCOUNTS ||--o| PROFILES : "owns (candidate)"
    ACCOUNTS ||--o{ GUARDIAN_LINKS : "acts as guardian"
    PROFILES ||--o{ GUARDIAN_LINKS : "is overseen by"
    PROFILES ||--|| PROFILE_PRIVATE_DETAILS : "separates PII"
    PROFILES ||--o{ PROFILE_PHOTOS : "has private photos"
    ACCOUNTS ||--o{ VERIFICATION_SUBMISSIONS : "submits KYC"
    PROFILES ||--o{ PROPOSALS : "sends"
    PROFILES ||--o{ PROPOSALS : "receives"
    PROPOSALS ||--o{ CONTACT_UNLOCKS : "grants consent"
    PROFILES ||--o{ SHORTLISTS : "bookmarks"
    ACCOUNTS ||--o{ BLOCKS : "blocks"
    ACCOUNTS ||--o{ REPORTS : "files"
    ACCOUNTS ||--o{ MODERATION_AUDIT_LOGS : "triggers/audited"
    BD_LOCATIONS ||--o{ PROFILES : "locates"
```

### 4.2 Core Tables & Key Columns

#### 1. `accounts` (1:1 with `auth.users`)
Stores authoritative authorization role and eligibility status—never editable directly by client updates to sensitive columns.
- `id` (`UUID PK`, references `auth.users.id` `ON DELETE CASCADE`)
- `role` (`ENUM`: `'candidate'`, `'guardian'`, `'moderator'`, `'super_admin'`) — default `'candidate'`
- `account_status` (`ENUM`: `'onboarding'`, `'pending_verification'`, `'active'`, `'suspended'`, `'banned'`, `'deactivated'`)
- `is_muslim_attested` (`BOOLEAN NOT NULL CHECK (is_muslim_attested = true)`)
- `is_bangladesh_eligible` (`BOOLEAN NOT NULL CHECK (is_bangladesh_eligible = true)`)
- `terms_accepted_at` (`TIMESTAMPTZ NOT NULL`)
- `phone_verified_at` (`TIMESTAMPTZ NULL`)
- `last_active_at` (`TIMESTAMPTZ`)

#### 2. `bd_locations` (Reference Table)
Pre-seeded official Bangladesh administrative hierarchy so searches and profiles stay consistent.
- `id` (`SERIAL PK`)
- `division_en` (`TEXT NOT NULL`), `division_bn` (`TEXT`)
- `district_en` (`TEXT NOT NULL`), `district_bn` (`TEXT`)
- `upazila_en` (`TEXT`), `upazila_bn` (`TEXT`)

#### 3. `profiles` (Public-Safe Matrimonial Biodata — Never Contains Direct Contact Info)
- `id` (`UUID PK`)
- `biodata_code` (`TEXT UNIQUE NOT NULL`, e.g., `DN-BD-100042` generated via sequence/hash—non-enumerable or server-generated)
- `owner_account_id` (`UUID NULL REFERENCES accounts(id)`) — nullable only when created by a guardian prior to ward claim, or always bound to a verified ward/guardian pair
- `primary_guardian_account_id` (`UUID NULL REFERENCES accounts(id)`)
- `profile_for` (`ENUM`: `'self'`, `'ward'`)
- `gender` (`ENUM`: `'groom'`, `'bride'`)
- `date_of_birth` (`DATE NOT NULL`) — **never returned in browse DTOs**; only server-computed `age` is exposed
  - **Age Constraint:** `CHECK (date_of_birth <= (CURRENT_DATE - INTERVAL '18 years'))` AND gender-aware legal check: `(gender = 'bride' AND date_of_birth <= CURRENT_DATE - INTERVAL '18 years') OR (gender = 'groom' AND date_of_birth <= CURRENT_DATE - INTERVAL '21 years')`
- `marital_status` (`ENUM`: `'never_married'`, `'divorced'`, `'widowed'`)
- `height_cm` (`SMALLINT CHECK (height_cm BETWEEN 120 AND 230)`)
- `origin_location_id` (`INT REFERENCES bd_locations(id)`)
- `current_location_id` (`INT REFERENCES bd_locations(id)`)
- `education_level` (`ENUM`: `'ssc'`, `'hsc'`, `'bachelors'`, `'masters'`, `'doctorate'`, `'madrasa_alia'`, `'madrasa_qawmi'`, `'diploma'`, `'other'`)
- `education_summary` (`TEXT`, moderated, sanitized against embedded phone numbers/URLs)
- `occupation_category` (`TEXT`), `occupation_summary` (`TEXT`, sanitized)
- `religious_practice` (`JSONB` structured fields: prayer consistency, Quran reading, Islamic attire/beard/hijab/niqab, madhhab/orientation optional)
- `family_overview` (`TEXT`, non-identifying family background: father/mother status, sibling count—no full names or addresses)
- `partner_preferences` (`JSONB`: preferred age range, preferred districts, education, marital status tolerance, religious expectations)
- `requires_guardian_approval` (`BOOLEAN NOT NULL DEFAULT true`) — strongly encouraged default (especially for bride profiles per Wali tradition; configurable with clear policy)
- `visibility_status` (`ENUM`: `'draft'`, `'pending_review'`, `'published'`, `'changes_requested'`, `'paused'`, `'rejected'`, `'married_closed'`)
- `verification_tier` (`ENUM`: `'unverified'`, `'phone_verified'`, `'id_verified'`, `'guardian_verified'`)
- `published_at` (`TIMESTAMPTZ NULL`)

#### 4. `profile_private_details` (Strictly Segregated PII Table)
1:1 with `profiles`. **Never** joined in browse queries.
- `profile_id` (`UUID PK REFERENCES profiles(id) ON DELETE CASCADE`)
- `full_legal_name` (`TEXT NOT NULL`)
- `personal_phone_e164` (`TEXT NOT NULL`, validated `+8801[3-9]\d{8}`)
- `whatsapp_e164` (`TEXT NULL`)
- `guardian_name` (`TEXT NOT NULL`)
- `guardian_relationship` (`TEXT NOT NULL`)
- `guardian_phone_e164` (`TEXT NOT NULL`)
- `current_address_detail` (`TEXT NOT NULL`)
- `institution_or_employer` (`TEXT NULL`)

#### 5. `guardian_links`
Supports multi-party family oversight cleanly.
- `id` (`UUID PK`)
- `profile_id` (`UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE`)
- `guardian_account_id` (`UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE`)
- `relationship` (`ENUM`: `'father'`, `'mother'`, `'brother'`, `'sister'`, `'paternal_uncle'`, `'maternal_uncle'`, `'other_wali'`)
- `permissions` (`JSONB`: `{ can_edit_profile, can_approve_proposals, can_view_unlocked_contacts }`)
- `status` (`ENUM`: `'pending_acceptance'`, `'active'`, `'revoked'`)
- `invited_by_account_id` (`UUID NOT NULL REFERENCES accounts(id)`)
- `accepted_at` (`TIMESTAMPTZ NULL`)
- Unique constraint: `(profile_id, guardian_account_id)`

#### 6. `profile_photos`
Stores references to objects in the **private** `profile-photos` bucket—never public URLs.
- `id` (`UUID PK`)
- `profile_id` (`UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE`)
- `original_storage_path` (`TEXT NOT NULL`)
- `blurred_storage_path` (`TEXT NULL`) — server-generated low-res/Gaussian-blurred derivative stored separately so un-unlocked viewers never receive original bytes
- `is_primary` (`BOOLEAN NOT NULL DEFAULT false`)
- `visibility_rule` (`ENUM`: `'hidden_until_unlock'`, `'blurred_until_unlock'`, `'visible_to_verified'`)
- `moderation_status` (`ENUM`: `'pending'`, `'approved'`, `'rejected'`)
- `moderated_by` (`UUID NULL REFERENCES accounts(id)`)
- `moderated_at` (`TIMESTAMPTZ NULL`)
- `rejection_reason` (`TEXT NULL`)

#### 7. `verification_submissions`
- `id` (`UUID PK`)
- `account_id` (`UUID NOT NULL REFERENCES accounts(id)`)
- `profile_id` (`UUID NULL REFERENCES profiles(id)`)
- `verification_type` (`ENUM`: `'nid'`, `'birth_certificate'`, `'passport'`, `'guardian_attestation'`)
- `document_front_path` (`TEXT NOT NULL`) — private bucket `verification-docs`
- `document_back_path` (`TEXT NULL`)
- `selfie_path` (`TEXT NULL`)
- `claimed_dob` (`DATE NOT NULL`)
- `document_identifier_hash` (`TEXT NOT NULL`) — SHA-256 + server pepper of NID/Passport number to detect duplicate/banned-user re-registrations without storing raw ID numbers in plaintext
- `status` (`ENUM`: `'pending'`, `'in_review'`, `'approved'`, `'rejected'`, `'purged'`)
- `reviewer_account_id` (`UUID NULL REFERENCES accounts(id)`)
- `reviewer_notes` (`TEXT NULL`)
- `reviewed_at` (`TIMESTAMPTZ NULL`)
- `purge_scheduled_at` (`TIMESTAMPTZ NULL`) — automated retention cleanup after approval/rejection

#### 8. `proposals` (Matrimonial Interest Requests)
- `id` (`UUID PK`)
- `sender_profile_id` (`UUID NOT NULL REFERENCES profiles(id)`)
- `receiver_profile_id` (`UUID NOT NULL REFERENCES profiles(id)`)
- `initiated_by_account_id` (`UUID NOT NULL REFERENCES accounts(id)`)
- `sender_guardian_status` (`ENUM`: `'not_required'`, `'pending'`, `'approved'`, `'rejected'`)
- `receiver_guardian_status` (`ENUM`: `'not_required'`, `'pending'`, `'approved'`, `'rejected'`)
- `status` (`ENUM`: `'awaiting_sender_guardian'`, `'sent'`, `'shortlisted'`, `'accepted'`, `'declined'`, `'withdrawn'`, `'expired'`)
- `intro_note` (`TEXT NOT NULL`, length-bounded & screened for contact-bypass attempts)
- `responded_at` (`TIMESTAMPTZ NULL`)
- `expires_at` (`TIMESTAMPTZ NOT NULL`, e.g., 30 days)
- Constraint: `CHECK (sender_profile_id <> receiver_profile_id)` + partial unique index preventing duplicate active proposals between the same pair.

#### 9. `contact_unlocks`
Explicit consent ledger recording who can access which contact details for an accepted proposal.
- `id` (`UUID PK`)
- `proposal_id` (`UUID UNIQUE NOT NULL REFERENCES proposals(id) ON DELETE CASCADE`)
- `sender_contact_shared` (`BOOLEAN NOT NULL DEFAULT false`)
- `receiver_contact_shared` (`BOOLEAN NOT NULL DEFAULT false`)
- `share_guardian_contact_only` (`BOOLEAN NOT NULL DEFAULT true`) — defaults to sharing Wali/guardian contact first rather than candidate's direct mobile number
- `unlocked_at` (`TIMESTAMPTZ NULL`)
- `revoked_by_account_id` (`UUID NULL REFERENCES accounts(id)`)
- `revoked_at` (`TIMESTAMPTZ NULL`)

#### 10. `shortlists`, `blocks`, `reports`, `notifications`, `moderation_audit_logs`
- **`shortlists`**: `(account_id, target_profile_id, private_note, created_at)`
- **`blocks`**: `(blocker_account_id, blocked_profile_id, reason, created_at)` — bidirectional filtering in browse & proposals
- **`reports`**: `(id, reporter_account_id, target_profile_id, target_proposal_id, category, description, priority, status, assigned_moderator_id, resolution_notes, resolved_at)` — `underage_concern` automatically sets `priority = 'critical'` and flags profile for immediate temporary hold
- **`notifications`**: `(id, recipient_account_id, type, title, body, action_url, read_at, created_at)`
- **`moderation_audit_logs`**: `(id, actor_account_id, actor_role, action, resource_type, resource_id, reason, ip_hash, user_agent_summary, created_at)` — `INSERT` only (no `UPDATE`/`DELETE` policies for any role, including moderators/admins via RLS)

---

## 5. Authentication Roles & Authorization Boundaries

### 5.1 Role Matrix

| Role | Scope & Capabilities | Hard Boundaries |
| :--- | :--- | :--- |
| **`anonymous`** (Unauthenticated) | View landing page, Islamic marriage guidelines, privacy policy, FAQ, proposed-initiative status, login/register pages. | **Zero access** to `profiles`, `profile_photos`, `proposals`, `profile_private_details`, or any user counts/directory. |
| **`candidate`** (Bride / Groom) | Complete onboarding, edit own biodata, upload private photos & KYC verification, invite/link guardian, browse verified opposite-gender `published` profiles, send/respond to proposals, manage shortlists/blocks/reports. | Cannot publish profile before verification; cannot browse if `account_status != 'active'`; cannot bypass guardian approval if `requires_guardian_approval = true`; cannot see private PII unless unlocked via mutual `contact_unlocks`. |
| **`guardian`** (Wali / Family) | Create/manage linked ward biodata (with ward visibility), approve/reject outgoing & incoming proposals for linked wards, view guardian-shared contact details upon mutual acceptance, submit guardian attestation. | Scoped strictly to `guardian_links` where `status = 'active'`; cannot browse profiles unrelated to their ward's active searches/proposals unless explicitly permitted; cannot impersonate moderators. |
| **`moderator`** | Review `verification_submissions`, approve/reject `profiles` and `profile_photos`, triage `reports`, place temporary holds on suspicious/underage accounts. | Can only access `profile_private_details` and `verification-docs` through audited server endpoints requiring a reason/ticket; **every PII/KYC view is logged**; cannot promote/demote roles or modify `moderation_audit_logs`. |
| **`super_admin`** | All moderator capabilities + assign/revoke `moderator` roles, configure platform-wide safety rules, manage Dawah Movement organizational disclosures, inspect `moderation_audit_logs`. | Cannot silently delete audit logs; critical role changes require re-authentication and emit immutable audit records. |

### 5.2 Authorization Enforcement Layers

1. **Supabase Auth Identity (`auth.users`):**
   - Email + password (strong password policy + breached password check) and/or verified email magic/OTP; Bangladesh mobile phone OTP (`+880`) for secondary contact verification.
   - Authoritative role lives in `public.accounts.role` (protected against client `UPDATE` via column-level privileges / RLS `WITH CHECK`).
2. **PostgreSQL RLS Helper Functions (`SECURITY DEFINER`, `search_path = public`):**
   - `current_account_role()`
   - `is_active_verified_user()`
   - `is_guardian_of(target_profile_id UUID)`
   - `has_contact_unlock(target_profile_id UUID)`
   - `is_blocked_between(account_a UUID, profile_b UUID)`
3. **TanStack Start Route & Server Function Middleware:**
   - Every `_app` loader checks `getAuthenticatedAccount()` and redirects unauthenticated users to `/auth/login`.
   - Every `_admin` loader verifies `role IN ('moderator', 'super_admin')`.
   - Every `createServerFn` validates input with `zod`, checks session via `supabase.auth.getUser()` (never `getSession()` alone on the server), verifies role/ownership, and runs rate-limiting checks.

---

## 6. Privacy & Security Architecture

### 6.1 Anti-Exposure of Personal Contact Details

- **Strict Table Separation:** `profiles` only holds safe matrimonial summary fields (age, gender, district, education level, occupation category, Islamic practice, preferences). `profile_private_details` is isolated in its own table.
- **Anti-Leak Text Sanitization:** Profile free-text fields (`education_summary`, `family_overview`, `intro_note`) pass through server-side regex/heuristic validation rejecting embedded Bangladeshi phone numbers (`01[3-9]...`, `+880...`), email addresses, Facebook/Telegram/WhatsApp links, or social handles before submission/publication.
- **Guardian-First Contact Unlock:** Even when a proposal reaches `accepted`, `contact_unlocks` defaults to `share_guardian_contact_only = true`, revealing the guardian's name and phone number first rather than the bride/groom's personal number.
- **No Unmoderated Open Chat:** No free-form messaging with strangers. Communication inside the platform (if enabled in Phase 4+) is restricted to an `accepted` proposal thread, visible to linked guardians, with report controls.

### 6.2 Private Photo & Verification Document Handling (Zero Public URLs)

- **Private Buckets Only:**
  - `profile-photos` (`public = false`, max 5 MB, JPEG/PNG/WebP validated by magic bytes, EXIF metadata stripped server-side using `sharp` or equivalent before storage).
  - `verification-docs` (`public = false`, accessible only by uploader on insert and audited `moderator`/`super_admin` on active review).
- **Blurred vs. Unblurred Delivery:**
  - When a user uploads a photo, the server strips EXIF GPS/device metadata and generates a blurred preview variant (`blurred_storage_path`).
  - Browse cards and un-unlocked profile views **only** receive a short-lived signed URL (e.g., **60–120 seconds TTL**) to the **blurred** image (or an inline placeholder avatar if `hidden_until_unlock`).
  - The original unblurred photo's short-lived signed URL is generated **only** if the viewer passes all checks: active verified session, not blocked, `moderation_status = 'approved'`, AND (`visibility_rule = 'visible_to_verified'` OR mutual `contact_unlocks` exists OR viewer is owner/linked guardian/active moderator).
- **KYC Retention & Minimization:**
  - Raw NID/passport/selfie images are automatically purged from `verification-docs` (e.g., 7 days after approval/rejection) via a scheduled job, keeping only `verification_tier`, `claimed_dob`, and `document_identifier_hash` (salted/peppered SHA-256) to prevent duplicate/banned accounts.

### 6.3 Underage Protection & Bangladesh-Only Compliance

- **Multi-Stage Age Gate:**
  1. Client-side DOB picker blocks dates younger than legal minimum (21 for groom, 18 for bride).
  2. Server Function validates DOB against current UTC+6 (`Asia/Dhaka`) date before database write.
  3. PostgreSQL `CHECK` constraint enforces legal minimum age at storage level regardless of client path.
  4. Moderator verification compares `claimed_dob` against submitted NID/Birth Certificate; mismatch triggers immediate rejection and account flag.
  5. Any user report with `category = 'underage_concern'` immediately transitions the target profile out of `published` into `suspended_review` and elevates to `critical` queue.

### 6.4 Application & Transport Security

- **Abuse & Scraping Prevention:**
  - Rate limiting per IP and per account on login, registration, proposal sends (e.g., max 5 active outgoing proposals/day), and profile detail fetches.
  - Cloudflare Turnstile bot protection on registration, login, and password reset.
  - Non-sequential `biodata_code` generation and cursor-based pagination (never expose total user directory dumps).
- **HTTP Security Headers (`vercel.json` / Nitro middleware):**
  - Strict `Content-Security-Policy` (no inline script execution except nonced/hashed scripts, `connect-src` restricted to app origin + Supabase project URL).
  - `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`.
- **No Secret Leakage:**
  - `SUPABASE_SERVICE_ROLE_KEY` and hashing peppers exist strictly in server environment variables and are never imported into client bundles (`src/lib/supabase/admin.ts` guarded against client bundling).

---

## 7. Frontend Routes & Dashboard Structure

### 7.1 Route Map (TanStack Router File-Based Routing)

| Route Path | Access | Purpose & Key Modules |
| :--- | :--- | :--- |
| `/` | Public | Brand hero (`#102C4E` / `#174A83`), mission statement, **"Proposed initiative under Dawah Movement (subject to organizational authorization)"** notice, privacy & guardian-first pledge, 3-step how-it-works, FAQ. |
| `/guidelines` | Public | Islamic Nikah etiquette, Bangladesh legal age & eligibility rules, zero-fee anti-scam notice. |
| `/privacy`, `/terms` | Public | Data minimization policy, private photo & contact consent rules, underage zero-tolerance policy. |
| `/auth/login`, `/auth/register` | Public (guest-only redirect) | Role selection (`Bride/Groom` vs `Guardian/Wali`), Bangladesh & Muslim attestation, DOB gate, Turnstile check. |
| `/auth/verify`, `/auth/callback` | Public/Semi-auth | Email/OTP verification & OAuth/magic-link callback handler (web & Capacitor deep-link ready). |
| `/onboarding` | Authenticated | Multi-step wizard: (1) Basic Info & BD Location, (2) Islamic Practice & Family, (3) Guardian Setup/Invite, (4) Private Contact Details, (5) Photo & ID Verification. |
| `/dashboard` | `_app` (Candidate / Guardian) | Role-aware home: verification status banner, profile completeness meter, incoming proposals summary, guardian action prompts, recent activity. |
| `/browse` | `_app` (Verified Active) | Filtered opposite-gender biodata feed: Division/District, Age range, Marital Status, Education, Religious practice tags. Displays blurred/avatar thumbnails & `DN-BD-XXXX` codes. |
| `/profiles/$biodataCode` | `_app` (Verified Active) | Full public-safe biodata view, compatibility highlights, private photo gallery (signed blurred/unlocked), Shortlist button, Send Proposal modal, Block/Report actions. |
| `/proposals` | `_app` | Tabs: `Received`, `Sent`, `Awaiting Guardian`, `Accepted & Unlocked`. Shows mutual consent state & unlocked guardian contact card. |
| `/guardian` | `_app` (Guardian / Candidate) | Linked wards list, invite/accept guardian link, ward biodata editor, guardian proposal approval queue. |
| `/settings/profile`, `/settings/photos`, `/settings/verification`, `/settings/privacy` | `_app` | Edit biodata (triggers re-moderation if key fields change), manage photo blur rules, re-submit ID, pause/close profile (`married_closed`), manage blocks. |
| `/admin` | `_admin` (Moderator / Admin) | Moderation overview: pending KYC count, pending profiles/photos, open safety reports, critical underage flags. |
| `/admin/verifications` | `_admin` | Split-pane ID & guardian attestation review (audited signed-URL viewer, DOB cross-check, approve/reject/request-resubmit). |
| `/admin/profiles` | `_admin` | Biodata & photo moderation queue (checks for contact leaks, inappropriate text, photo policy compliance). |
| `/admin/reports` | `_admin` | Safety reports & underage escalations queue with suspend/ban/dismiss actions. |
| `/admin/users` | `_admin` (`super_admin` for role changes) | Account lookup, status management, moderator assignment. |
| `/admin/audit-logs` | `_admin` (`super_admin`) | Immutable filterable log (`JetBrains Mono` timestamps, actor, target, reason) of all sensitive admin actions. |

### 7.2 Responsive & Dashboard UX Principles

- **Mobile-First Navigation:** Sticky top bar (`#102C4E` / `#FFFFFF`) on desktop; thumb-friendly bottom navigation bar on mobile viewports (`Dashboard`, `Browse`, `Proposals`, `Guardian`, `Profile`) matching future Capacitor mobile UX.
- **No Unverified Browsing:** Unverified users can complete onboarding and track their verification queue status on `/dashboard`, while `/browse` remains locked with a clear progress checklist until approved.

---

## 8. PWA & Future Capacitor Compatibility Plan

### 8.1 PWA Architecture (`vite-plugin-pwa`)

- **App Manifest:**
  - `name`: `Dawah Nikah`, `short_name`: `Dawah Nikah`
  - `theme_color`: `#174A83`, `background_color`: `#FFFFFF`
  - `display`: `standalone`, `orientation`: `portrait`
  - Maskable & standard PNG icons (`192x192`, `512x512`).
- **Privacy-Safe Service Worker Caching Policy (Critical):**
  - **Cache (`CacheFirst` / `StaleWhileRevalidate`):** Static JS/CSS bundles, self-hosted `Inter` and `JetBrains Mono` fonts, SVG brand assets, `/offline.html`.
  - **NEVER Cache (`NetworkOnly`):**
    - All `/api/*` and TanStack Start server function requests
    - All Supabase REST/Auth endpoints (`*.supabase.co/*`)
    - All signed Storage URLs (to ensure revoked or expired private photos never linger on shared family devices)
    - Authenticated HTML routes (`/dashboard`, `/browse`, `/proposals`, `/admin/*`).
  - Clear any user-session client caches (`TanStack Query` memory/persister) immediately on logout.

### 8.2 Future Capacitor (Android & iOS) Strategy

**Key Architectural Challenge:** TanStack Start runs SSR and `createServerFn` on Vercel (Node/Nitro), whereas a Capacitor WebView runs locally on-device without a Node server.

**Recommended Compatibility Design (Decoupled Backend Surface):**
1. **API-Accessible Server Layer:** Expose core client-mutating/querying operations either through standard HTTP endpoints under `src/routes/api/*` (or TanStack Start Server Functions with explicit JSON + Bearer token support) so a future Capacitor client bundle (`dist/client` in SPA mode) or remote-origin Capacitor shell can communicate cleanly over HTTPS with Vercel.
2. **Platform Adapter Abstraction (`src/lib/platform/`):**
   - **Auth Storage:** On Web/PWA, `@supabase/ssr` manages `HttpOnly` cookies via TanStack Start. On Capacitor, a `PlatformAuthAdapter` uses `@capacitor/preferences` / native secure keychain storage and sends `Authorization: Bearer <access_token>` to API routes.
   - **Deep Linking:** Auth verification callbacks and proposal notification links route through a unified handler compatible with Universal Links (iOS) and App Links (Android) (`@capacitor/app`).
   - **Media Capture:** File picker component abstracts `<input type="file">` on Web vs `@capacitor/camera` (selecting gallery/camera without storing unencrypted temp files permanently) on native.
   - **Push Notifications:** In-app + Web Push abstraction ready to swap in `@capacitor/push-notifications` (FCM/APNs) storing device tokens in a `push_tokens` table.
3. **Mobile Layout Readiness from Day 1:**
   - Respect CSS safe areas (`viewport-fit=cover`, `padding-bottom: env(safe-area-inset-bottom)`).
   - Minimum `44x44px` touch targets, no hover-only tooltips, and zero reliance on desktop-only multi-tab popups.

---

## 9. Dependencies & Deployment Requirements

### 9.1 Package Dependencies

| Category | Packages | Notes |
| :--- | :--- | :--- |
| **Core Framework** | `react@^19`, `react-dom@^19`, `@tanstack/react-router@^1`, `@tanstack/react-start@^1` | Full-stack SSR, file-based routing, `createServerFn` |
| **Build & Deployment** | `vite`, `@vitejs/plugin-react`, `nitro`, `typescript@^5` | Nitro Vite plugin compiles cleanly to Vercel Fluid Compute |
| **Styling & UI** | `tailwindcss`, `@tailwindcss/vite`, `lucide-react`, `clsx`, `tailwind-merge` | Utility-first styling with brand tokens; React 19 peer-compatible icons |
| **Fonts** | `@fontsource-variable/inter`, `@fontsource-variable/jetbrains-mono` | Self-hosted fonts for PWA reliability & privacy |
| **Backend & Data** | `@supabase/supabase-js`, `@supabase/ssr`, `@tanstack/react-query` | Auth, PostgreSQL RLS, Private Storage, optimistic client cache |
| **Validation & Forms** | `zod`, `@tanstack/react-form` (or `react-hook-form` + `@hookform/resolvers`) | Shared client/server schemas for BD phone, DOB, biodata |
| **Security & Media** | `sharp` (server-side image resize, EXIF strip, blur generation) | Ensures private photos have zero EXIF leaks and safe blurred previews |
| **PWA** | `vite-plugin-pwa` | Web manifest & strict `NetworkOnly` privacy-safe service worker |
| **Testing & Quality** | `vitest`, `@testing-library/react`, `playwright`, `eslint`, `prettier` | Unit, RLS/server integration, and E2E browser testing |
| **Future Capacitor** | `@capacitor/core`, `@capacitor/cli`, `@capacitor/android`, `@capacitor/ios`, `@capacitor/app`, `@capacitor/preferences`, `@capacitor/camera`, `@capacitor/push-notifications` | Installed only when starting mobile wrapper phase; interfaces prepared in Phase 1 |

### 9.2 Environment Variables (Template — Do Not Commit Secrets)

**Client-Exposed (`VITE_*`):**
- `VITE_SUPABASE_URL` — Supabase project API URL
- `VITE_SUPABASE_ANON_KEY` — Supabase public/publishable anon key (safe only because RLS is enforced on every table)
- `VITE_TURNSTILE_SITE_KEY` — Cloudflare Turnstile public site key
- `VITE_APP_URL` — Canonical deployment URL (`https://...`)

**Server-Only (Vercel Encrypted Env Vars — Never prefixed with `VITE_`):**
- `SUPABASE_SERVICE_ROLE_KEY` — Privileged server key for audited KYC/admin/blur jobs
- `DOCUMENT_HASH_PEPPER` — Cryptographic pepper for hashing NID/document identifiers
- `TURNSTILE_SECRET_KEY` — Server-side bot verification secret
- `CRON_SECRET` — Secret header protecting scheduled KYC purge / proposal expiry endpoints

### 9.3 Infrastructure & Deployment Requirements

1. **Vercel:**
   - Node.js 22 LTS runtime, Nitro preset (`vercel`), Fluid Compute enabled for SSR and Server Functions.
   - Vercel Cron (or Supabase `pg_cron`) for: (a) purging expired `verification-docs` objects, (b) expiring stale proposals after 30 days.
   - Separate `Preview` (staging Supabase project) and `Production` (production Supabase project) environments.
2. **Supabase:**
   - Region closest to Bangladesh: **`ap-southeast-1` (Singapore)** for low latency.
   - Two private storage buckets (`profile-photos`, `verification-docs`) with strict RLS policies.
   - Custom SMTP (e.g., Resend/Postmark with DKIM/SPF) for reliable auth & guardian invitation emails, plus Bangladesh-compatible SMS OTP provider if phone OTP is enabled at launch.
   - Point-in-Time Recovery (PITR) & automated daily backups enabled for production.
3. **Organizational Prerequisites (Pre-Launch Gate):**
   - Formal authorization from **Dawah Movement** leadership to operate under the proposed name and governance structure.
   - Designated vetted `super_admin` and initial volunteer/staff `moderator` team (male/female moderators recommended for culturally sensitive photo/ID verification).
   - Finalized Privacy Policy & Terms tailored to Bangladesh legal context.

---

## 10. Phased Implementation Roadmap

### Phase 0: Governance & Repository Bootstrap
- Obtain Dawah Movement organizational authorization sign-off & finalize moderator SOPs.
- Initialize Git repository, TanStack Start + React 19 + TypeScript + Tailwind CSS + Nitro/Vercel project skeleton.
- Configure ESLint, Prettier, Vitest, CI checks, and Vercel staging preview.
- Provision Supabase staging project (`ap-southeast-1`) and local Supabase CLI workflow.

### Phase 1: Design System, Auth & Role Foundations
- Implement brand tokens (`#174A83`, `#102C4E`, `#2867A8`, `#EAF3FC`, `#FFFFFF`), `Inter` & `JetBrains Mono` typography, and core accessible UI primitives.
- Build public landing page (with proposed initiative notice), guidelines, privacy, and terms pages.
- Set up `@supabase/ssr` cookie-based auth in TanStack Start + `accounts` migration + Turnstile protection.
- Implement `beforeLoad` route guards (`_app`, `_admin`), BD-only & Muslim attestation gates, and server-side DOB/age validation.

### Phase 2: Database Schema, Biodata, Location & Guardian System
- Apply PostgreSQL migrations for `bd_locations` (8 divisions, 64 districts, upazilas), `profiles`, `profile_private_details`, and `guardian_links`.
- Write and test strict RLS policies for every table (zero public access, segregated PII).
- Build multi-step `/onboarding` and `/settings/profile` flows with anti-contact-leak sanitization.
- Implement `/guardian` invite/accept flow and ward management permissions.

### Phase 3: Private Media, Identity Verification & Moderation Console
- Configure private Supabase Storage buckets (`profile-photos`, `verification-docs`).
- Build server-side image pipeline (EXIF stripping, blurred derivative generation, short-lived signed-URL broker).
- Build `/settings/verification` KYC submission flow with duplicate-ID hash checks.
- Build `/admin` moderation console (`verifications`, `profiles`, `reports`, `users`, immutable `moderation_audit_logs`) and automated KYC document purge cron.

### Phase 4: Matrimonial Discovery, Proposals & Consent-Based Contact Unlock
- Build `/browse` with verified-only gating, bidirectional block filtering, and Bangladesh location/practice filters.
- Build `/profiles/$biodataCode` with blurred/unlocked photo logic, shortlisting, and reporting (including critical underage escalation).
- Implement `/proposals` state machine including mandatory guardian approval steps where configured.
- Implement `contact_unlocks` ledger (defaulting to guardian contact first) and mutual reveal UI.

### Phase 5: PWA Hardening, Security Testing & Pre-Launch Audit
- Configure `vite-plugin-pwa` with strict `NetworkOnly` rules for all authenticated/API/signed-URL routes.
- Write automated RLS penetration tests (verifying anon, unverified, blocked, and non-unlocked users cannot read `profile_private_details` or unblurred photo URLs).
- Run Playwright E2E tests covering candidate onboarding, guardian approval, underage rejection, moderation, and contact unlock.
- Perform security header, CSP, rate-limit, and accessibility (WCAG AA) audit.

### Phase 6: Production Launch & Future Capacitor Wrapper
- Deploy production Supabase + Vercel environments and run smoke tests.
- Monitor moderation SLAs, abuse reports, and performance metrics.
- Once web/PWA is stable, add Capacitor Android/iOS targets wrapping the API-decoupled client, integrating native Secure Preferences, App Links, Camera, and FCM/APNs push notifications.
