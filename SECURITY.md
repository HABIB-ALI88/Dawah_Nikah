# Dawah Nikah — Security & Privacy Architecture

## 1. Core Security Principles

1. **Zero Public Contact Details:**
   Personal legal names, Bangladeshi mobile numbers (`+880...`), WhatsApp numbers, and street addresses are isolated in `public.profile_private_details` and are **never** queried in public previews or `/browse` searches.
2. **Zero Public Image URLs:**
   All profile photos and verification documents reside in private Supabase Storage buckets (`public = false`). The codebase never calls `getPublicUrl()`. Images are delivered only via server-verified, short-lived signed URLs (90–120 seconds TTL).
3. **EXIF Stripping & Blurred Previews:**
   Server-side `sharp` processing rotates, converts to WebP, strips all EXIF/GPS/camera metadata, and produces a strongly blurred preview derivative (`blurred_storage_path`) so un-unlocked viewers never receive original photo bytes.
4. **Bangladesh Legal Marriage Age Enforcement:**
   Enforced across three independent layers:
   - UI / Zod validation (`isLegalMarriageAge()` in `Asia/Dhaka` UTC+6 timezone)
   - Server Function validation before inserts/updates
   - PostgreSQL `CHECK` constraint (`chk_legal_marriage_age`): **21+ for Groom, 18+ for Bride**
   - Automatic critical-priority suspension trigger (`trg_underage_report_escalation`) whenever a profile receives an `underage_concern` report.

---

## 2. Role & Row-Level Security (RLS) Boundaries

- **Privilege Escalation Prevention:** `REVOKE UPDATE (role, account_status, email_verified_at) ON public.accounts FROM authenticated` plus `WITH CHECK` RLS rules prevent any user from elevating their own role via Supabase client calls.
- **Staff Auditing:** Every moderation queue load and decision is written to `public.moderation_audit_logs`, which has no `UPDATE` or `DELETE` RLS policies for any role.
- **Client Bundle Isolation:** `SUPABASE_SERVICE_ROLE_KEY`, `DOCUMENT_HASH_PEPPER`, and `CRON_SECRET` reside strictly in server-only modules (`src/lib/env.ts`, `src/lib/supabase/admin.ts`) with runtime browser-context guards.

---

## 3. Anti-Abuse & Retention Controls

- **Anti-Contact-Leak Screening:** Public biodata fields and proposal introduction notes reject embedded Bangladeshi phone numbers, email addresses, URLs, and social handles.
- **Rate Limiting:** Database-backed sliding-window limits protect registration, login, password reset, photo uploads, KYC submissions, reports, and outgoing proposals (default 5/day).
- **KYC Retention Minimization:** Uploaded identity documents are hashed with HMAC-SHA256 (`DOCUMENT_HASH_PEPPER`) for duplicate/ban enforcement and scheduled for physical storage deletion 7 days after review.
- **PWA Privacy Rule:** The Service Worker uses `NetworkOnly` for all Supabase requests, `/api/*`, and authenticated routes so sensitive matrimonial data is never persisted in offline browser caches.
