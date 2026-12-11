-- ============================================================================
-- 0002_core_tables.sql
-- Dawah Nikah: Core Normalized Schema, Constraints, Indexes, and Triggers
-- ============================================================================

-- 1. Accounts (1:1 with auth.users)
create table if not exists public.accounts (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  role public.account_role not null default 'candidate',
  account_status public.account_status_enum not null default 'onboarding',
  is_muslim_attested boolean not null default false,
  is_bangladesh_eligible boolean not null default false,
  preferred_language text not null default 'en' check (preferred_language in ('en', 'bn')),
  terms_accepted_at timestamptz,
  email_verified_at timestamptz,
  deletion_requested_at timestamptz,
  deletion_reason text,
  last_active_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_accounts_role on public.accounts (role);
create index if not exists idx_accounts_status on public.accounts (account_status);

create trigger trg_accounts_updated_at
  before update on public.accounts
  for each row execute function public.set_updated_at();

-- 2. Profiles (Public-Safe Matrimonial Biodata — ZERO direct contact PII)
create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  biodata_code text unique not null default public.generate_biodata_code(),
  owner_account_id uuid references public.accounts(id) on delete set null,
  primary_guardian_account_id uuid references public.accounts(id) on delete set null,
  profile_for text not null default 'self' check (profile_for in ('self', 'ward')),
  gender text not null check (gender in ('groom', 'bride')),
  date_of_birth date not null,
  marital_status text not null check (marital_status in ('never_married', 'divorced', 'widowed')),
  height_cm smallint check (height_cm is null or height_cm between 120 and 230),
  complexion text,
  origin_location_id int references public.bd_locations(id) on delete set null,
  current_location_id int references public.bd_locations(id) on delete set null,
  education_level text not null check (
    education_level in (
      'ssc',
      'hsc',
      'bachelors',
      'masters',
      'doctorate',
      'madrasa_alia',
      'madrasa_qawmi',
      'diploma',
      'other'
    )
  ),
  education_summary text not null default '',
  occupation_category text not null default '',
  occupation_summary text not null default '',
  religious_practice jsonb not null default '{}'::jsonb,
  family_overview text not null default '',
  about_me text not null default '',
  partner_preferences jsonb not null default '{}'::jsonb,
  requires_guardian_approval boolean not null default true,
  completion_percentage smallint not null default 0 check (completion_percentage between 0 and 100),
  visibility_status text not null default 'draft' check (
    visibility_status in (
      'draft',
      'pending_review',
      'published',
      'changes_requested',
      'paused',
      'rejected',
      'suspended_review',
      'married_closed'
    )
  ),
  verification_tier text not null default 'unverified' check (
    verification_tier in ('unverified', 'email_verified', 'id_verified', 'guardian_verified')
  ),
  moderation_notes text,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint chk_profile_owner_or_guardian check (
    owner_account_id is not null or primary_guardian_account_id is not null
  ),
  -- Bangladesh Child Marriage Restraint Act 2017 enforcement:
  -- Minimum 18 years for bride, 21 years for groom
  constraint chk_legal_marriage_age check (
    (gender = 'bride' and date_of_birth <= (current_date - interval '18 years'))
    or
    (gender = 'groom' and date_of_birth <= (current_date - interval '21 years'))
  )
);

create unique index if not exists idx_profiles_owner_unique
  on public.profiles (owner_account_id)
  where owner_account_id is not null;

create index if not exists idx_profiles_browse
  on public.profiles (visibility_status, gender, current_location_id, marital_status, education_level);
create index if not exists idx_profiles_guardian
  on public.profiles (primary_guardian_account_id);
create index if not exists idx_profiles_dob
  on public.profiles (date_of_birth);

create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- 3. Profile Private Details (Strictly Segregated PII — 1:1 with profiles)
create table if not exists public.profile_private_details (
  profile_id uuid primary key references public.profiles(id) on delete cascade,
  full_legal_name text not null,
  personal_phone_e164 text not null check (personal_phone_e164 ~ '^\+8801[3-9][0-9]{8}$'),
  whatsapp_e164 text check (whatsapp_e164 is null or whatsapp_e164 ~ '^\+8801[3-9][0-9]{8}$'),
  guardian_name text not null,
  guardian_relationship text not null,
  guardian_phone_e164 text not null check (guardian_phone_e164 ~ '^\+8801[3-9][0-9]{8}$'),
  current_address_detail text not null,
  institution_or_employer text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_profile_private_details_updated_at
  before update on public.profile_private_details
  for each row execute function public.set_updated_at();

-- 4. Guardian Links (Wali & Family Oversight)
create table if not exists public.guardian_links (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  guardian_account_id uuid references public.accounts(id) on delete cascade,
  guardian_email text not null,
  relationship text not null check (
    relationship in (
      'father',
      'mother',
      'brother',
      'sister',
      'paternal_uncle',
      'maternal_uncle',
      'other_wali'
    )
  ),
  can_edit_profile boolean not null default false,
  can_approve_proposals boolean not null default true,
  can_view_unlocked_contacts boolean not null default true,
  status text not null default 'pending_acceptance' check (
    status in ('pending_acceptance', 'active', 'revoked')
  ),
  invited_by_account_id uuid not null references public.accounts(id) on delete cascade,
  accepted_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists idx_guardian_links_unique_pair
  on public.guardian_links (profile_id, lower(guardian_email));
create index if not exists idx_guardian_links_guardian
  on public.guardian_links (guardian_account_id, status);

create trigger trg_guardian_links_updated_at
  before update on public.guardian_links
  for each row execute function public.set_updated_at();

-- 5. Profile Photos (Private Storage references only — ZERO public URLs)
create table if not exists public.profile_photos (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  original_storage_path text not null,
  blurred_storage_path text,
  is_primary boolean not null default false,
  visibility_rule text not null default 'blurred_until_unlock' check (
    visibility_rule in ('hidden_until_unlock', 'blurred_until_unlock', 'visible_to_verified')
  ),
  moderation_status text not null default 'pending' check (
    moderation_status in ('pending', 'approved', 'rejected')
  ),
  moderated_by uuid references public.accounts(id) on delete set null,
  moderated_at timestamptz,
  rejection_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_profile_photos_profile
  on public.profile_photos (profile_id, moderation_status);

create trigger trg_profile_photos_updated_at
  before update on public.profile_photos
  for each row execute function public.set_updated_at();

-- 6. Verification Submissions (KYC / Identity / Guardian Attestation)
create table if not exists public.verification_submissions (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references public.accounts(id) on delete cascade,
  profile_id uuid references public.profiles(id) on delete set null,
  verification_type text not null check (
    verification_type in ('nid', 'birth_certificate', 'passport', 'guardian_attestation')
  ),
  document_front_path text not null,
  document_back_path text,
  selfie_path text,
  claimed_dob date not null,
  document_identifier_hash text not null,
  status text not null default 'pending' check (
    status in ('pending', 'in_review', 'approved', 'rejected', 'purged')
  ),
  reviewer_account_id uuid references public.accounts(id) on delete set null,
  reviewer_notes text,
  rejection_reason text,
  reviewed_at timestamptz,
  purge_scheduled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_verification_submissions_status
  on public.verification_submissions (status, created_at);
create index if not exists idx_verification_submissions_account
  on public.verification_submissions (account_id);
create index if not exists idx_verification_submissions_doc_hash
  on public.verification_submissions (document_identifier_hash);

create trigger trg_verification_submissions_updated_at
  before update on public.verification_submissions
  for each row execute function public.set_updated_at();

-- 7. Proposals (Nikah Interest Requests)
create table if not exists public.proposals (
  id uuid primary key default gen_random_uuid(),
  sender_profile_id uuid not null references public.profiles(id) on delete cascade,
  receiver_profile_id uuid not null references public.profiles(id) on delete cascade,
  initiated_by_account_id uuid not null references public.accounts(id) on delete cascade,
  sender_guardian_status text not null default 'not_required' check (
    sender_guardian_status in ('not_required', 'pending', 'approved', 'rejected')
  ),
  receiver_guardian_status text not null default 'not_required' check (
    receiver_guardian_status in ('not_required', 'pending', 'approved', 'rejected')
  ),
  status text not null default 'sent' check (
    status in (
      'awaiting_sender_guardian',
      'sent',
      'shortlisted',
      'accepted',
      'declined',
      'withdrawn',
      'expired'
    )
  ),
  intro_note text not null,
  response_note text,
  responded_at timestamptz,
  expires_at timestamptz not null default (now() + interval '30 days'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint chk_proposals_distinct_profiles check (sender_profile_id <> receiver_profile_id)
);

create unique index if not exists idx_proposals_active_pair
  on public.proposals (
    least(sender_profile_id, receiver_profile_id),
    greatest(sender_profile_id, receiver_profile_id)
  )
  where status in ('awaiting_sender_guardian', 'sent', 'shortlisted', 'accepted');

create index if not exists idx_proposals_sender on public.proposals (sender_profile_id, status);
create index if not exists idx_proposals_receiver on public.proposals (receiver_profile_id, status);

create trigger trg_proposals_updated_at
  before update on public.proposals
  for each row execute function public.set_updated_at();

-- 8. Contact Unlocks (Explicit Consent Record for Revealing Private Details)
create table if not exists public.contact_unlocks (
  id uuid primary key default gen_random_uuid(),
  proposal_id uuid unique not null references public.proposals(id) on delete cascade,
  sender_contact_shared boolean not null default false,
  receiver_contact_shared boolean not null default false,
  share_guardian_contact_only boolean not null default true,
  unlocked_at timestamptz,
  revoked_by_account_id uuid references public.accounts(id) on delete set null,
  revoked_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_contact_unlocks_updated_at
  before update on public.contact_unlocks
  for each row execute function public.set_updated_at();

-- 9. Shortlists
create table if not exists public.shortlists (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references public.accounts(id) on delete cascade,
  target_profile_id uuid not null references public.profiles(id) on delete cascade,
  private_note text,
  created_at timestamptz not null default now(),
  unique (account_id, target_profile_id)
);

-- 10. Blocks
create table if not exists public.blocks (
  id uuid primary key default gen_random_uuid(),
  blocker_account_id uuid not null references public.accounts(id) on delete cascade,
  blocked_profile_id uuid not null references public.profiles(id) on delete cascade,
  reason text,
  created_at timestamptz not null default now(),
  unique (blocker_account_id, blocked_profile_id)
);

create index if not exists idx_blocks_blocked_profile on public.blocks (blocked_profile_id);

-- 11. Reports & Complaints
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_account_id uuid not null references public.accounts(id) on delete cascade,
  target_profile_id uuid references public.profiles(id) on delete set null,
  target_proposal_id uuid references public.proposals(id) on delete set null,
  category text not null check (
    category in (
      'fake_profile',
      'underage_concern',
      'inappropriate_behavior',
      'contact_solicitation',
      'scam',
      'harassment',
      'other'
    )
  ),
  description text not null,
  priority text not null default 'normal' check (priority in ('normal', 'high', 'critical')),
  status text not null default 'open' check (status in ('open', 'investigating', 'resolved', 'dismissed')),
  assigned_moderator_id uuid references public.accounts(id) on delete set null,
  resolution_notes text,
  resolved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_reports_status_priority on public.reports (status, priority, created_at);

create trigger trg_reports_updated_at
  before update on public.reports
  for each row execute function public.set_updated_at();

-- 12. Notifications
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_account_id uuid not null references public.accounts(id) on delete cascade,
  type text not null,
  title_en text not null,
  title_bn text not null,
  body_en text not null,
  body_bn text not null,
  action_url text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_notifications_recipient
  on public.notifications (recipient_account_id, read_at, created_at desc);

-- 13. Moderation Audit Logs (Immutable Append-Only)
create table if not exists public.moderation_audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_account_id uuid references public.accounts(id) on delete set null,
  actor_role public.account_role not null,
  action text not null,
  resource_type text not null,
  resource_id text not null,
  reason text not null default '',
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_audit_logs_created_at
  on public.moderation_audit_logs (created_at desc);
create index if not exists idx_audit_logs_actor
  on public.moderation_audit_logs (actor_account_id, created_at desc);

-- 14. Platform Settings (Admin Configurable Policy Flags)
create table if not exists public.platform_settings (
  key text primary key,
  value jsonb not null,
  description text not null default '',
  updated_by uuid references public.accounts(id) on delete set null,
  updated_at timestamptz not null default now()
);

create trigger trg_platform_settings_updated_at
  before update on public.platform_settings
  for each row execute function public.set_updated_at();

-- 15. Rate Limit Events (Server-Side Anti-Abuse Tracking)
create table if not exists public.rate_limit_events (
  id bigint generated always as identity primary key,
  bucket_key text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_rate_limit_bucket_time
  on public.rate_limit_events (bucket_key, created_at desc);
