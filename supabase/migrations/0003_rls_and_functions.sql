-- ============================================================================
-- 0003_rls_and_functions.sql
-- Dawah Nikah: Authorization Helper Functions & Strict Row-Level Security
-- ============================================================================

-- Helper functions (SECURITY DEFINER with locked search_path)
create or replace function public.current_account_role()
returns public.account_role
language sql
stable
security definer
set search_path = public
as $$
  select role from public.accounts where id = auth.uid();
$$;

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.accounts
    where id = auth.uid()
      and role in ('moderator', 'super_admin')
      and account_status = 'active'
  );
$$;

create or replace function public.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.accounts
    where id = auth.uid()
      and role = 'super_admin'
      and account_status = 'active'
  );
$$;

create or replace function public.is_active_verified_user()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.accounts
    where id = auth.uid()
      and account_status = 'active'
      and email_verified_at is not null
  );
$$;

create or replace function public.is_profile_owner(p_profile_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = p_profile_id
      and (owner_account_id = auth.uid() or primary_guardian_account_id = auth.uid())
  );
$$;

create or replace function public.is_guardian_of(p_profile_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = p_profile_id
      and p.primary_guardian_account_id = auth.uid()
  )
  or exists (
    select 1
    from public.guardian_links gl
    where gl.profile_id = p_profile_id
      and gl.guardian_account_id = auth.uid()
      and gl.status = 'active'
  );
$$;

create or replace function public.can_guardian_edit_profile(p_profile_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = p_profile_id
      and (p.owner_account_id = auth.uid() or p.primary_guardian_account_id = auth.uid())
  )
  or exists (
    select 1
    from public.guardian_links gl
    where gl.profile_id = p_profile_id
      and gl.guardian_account_id = auth.uid()
      and gl.status = 'active'
      and gl.can_edit_profile = true
  );
$$;

create or replace function public.is_blocked_between(p_account_id uuid, p_profile_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.blocks b
    where b.blocker_account_id = p_account_id
      and b.blocked_profile_id = p_profile_id
  )
  or exists (
    select 1
    from public.blocks b
    join public.profiles viewer_p on viewer_p.id = b.blocked_profile_id
    join public.profiles target_p on target_p.id = p_profile_id
    where b.blocker_account_id = target_p.owner_account_id
      and (viewer_p.owner_account_id = p_account_id or viewer_p.primary_guardian_account_id = p_account_id)
  );
$$;

create or replace function public.has_contact_unlock_for_profile(p_target_profile_id uuid, p_viewer_account_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.contact_unlocks cu
    join public.proposals pr on pr.id = cu.proposal_id
    join public.profiles my_p on (
      my_p.id = case
        when pr.sender_profile_id = p_target_profile_id then pr.receiver_profile_id
        else pr.sender_profile_id
      end
    )
    where cu.revoked_at is null
      and pr.status = 'accepted'
      and (
        (pr.sender_profile_id = p_target_profile_id and cu.sender_contact_shared = true)
        or
        (pr.receiver_profile_id = p_target_profile_id and cu.receiver_contact_shared = true)
      )
      and (
        my_p.owner_account_id = p_viewer_account_id
        or my_p.primary_guardian_account_id = p_viewer_account_id
        or exists (
          select 1
          from public.guardian_links gl
          where gl.profile_id = my_p.id
            and gl.guardian_account_id = p_viewer_account_id
            and gl.status = 'active'
            and gl.can_view_unlocked_contacts = true
        )
      )
  );
$$;

-- Enable RLS on all tables
alter table public.bd_locations enable row level security;
alter table public.accounts enable row level security;
alter table public.profiles enable row level security;
alter table public.profile_private_details enable row level security;
alter table public.guardian_links enable row level security;
alter table public.profile_photos enable row level security;
alter table public.verification_submissions enable row level security;
alter table public.proposals enable row level security;
alter table public.contact_unlocks enable row level security;
alter table public.shortlists enable row level security;
alter table public.blocks enable row level security;
alter table public.reports enable row level security;
alter table public.notifications enable row level security;
alter table public.moderation_audit_logs enable row level security;
alter table public.platform_settings enable row level security;
alter table public.rate_limit_events enable row level security;

-- Column-level safeguard on accounts so authenticated clients can never escalate privileges
revoke update (role, account_status, email_verified_at) on public.accounts from authenticated;

-- 1. bd_locations (public reference read-only)
create policy "bd_locations_select_all"
  on public.bd_locations for select
  to anon, authenticated
  using (true);

-- 2. accounts
create policy "accounts_select_self_or_staff"
  on public.accounts for select
  to authenticated
  using (id = auth.uid() or public.is_staff());

create policy "accounts_insert_self"
  on public.accounts for insert
  to authenticated
  with check (
    id = auth.uid()
    and role in ('candidate', 'guardian')
    and account_status in ('onboarding', 'pending_verification')
  );

create policy "accounts_update_self_safe"
  on public.accounts for update
  to authenticated
  using (id = auth.uid())
  with check (
    id = auth.uid()
    and role = (select a.role from public.accounts a where a.id = auth.uid())
    and account_status = (select a.account_status from public.accounts a where a.id = auth.uid())
  );

-- 3. profiles
create policy "profiles_select_authorized"
  on public.profiles for select
  to authenticated
  using (
    public.is_profile_owner(id)
    or public.is_guardian_of(id)
    or public.is_staff()
    or (
      visibility_status = 'published'
      and public.is_active_verified_user()
      and not public.is_blocked_between(auth.uid(), id)
    )
  );

create policy "profiles_insert_owner_or_guardian"
  on public.profiles for insert
  to authenticated
  with check (
    owner_account_id = auth.uid()
    or primary_guardian_account_id = auth.uid()
  );

create policy "profiles_update_owner_guardian_or_staff"
  on public.profiles for update
  to authenticated
  using (
    public.can_guardian_edit_profile(id)
    or public.is_staff()
  )
  with check (
    public.can_guardian_edit_profile(id)
    or public.is_staff()
  );

-- 4. profile_private_details (Strict PII boundary)
create policy "private_details_select_strict"
  on public.profile_private_details for select
  to authenticated
  using (
    public.is_profile_owner(profile_id)
    or public.is_guardian_of(profile_id)
    or public.has_contact_unlock_for_profile(profile_id, auth.uid())
    or public.is_staff()
  );

create policy "private_details_insert_owner_or_guardian"
  on public.profile_private_details for insert
  to authenticated
  with check (public.can_guardian_edit_profile(profile_id));

create policy "private_details_update_owner_or_guardian"
  on public.profile_private_details for update
  to authenticated
  using (public.can_guardian_edit_profile(profile_id))
  with check (public.can_guardian_edit_profile(profile_id));

-- 5. guardian_links
create policy "guardian_links_select_involved"
  on public.guardian_links for select
  to authenticated
  using (
    public.is_profile_owner(profile_id)
    or guardian_account_id = auth.uid()
    or lower(guardian_email) = lower((select email from public.accounts where id = auth.uid()))
    or public.is_staff()
  );

create policy "guardian_links_insert_owner"
  on public.guardian_links for insert
  to authenticated
  with check (
    invited_by_account_id = auth.uid()
    and (public.is_profile_owner(profile_id) or public.is_guardian_of(profile_id))
  );

create policy "guardian_links_update_involved"
  on public.guardian_links for update
  to authenticated
  using (
    public.is_profile_owner(profile_id)
    or guardian_account_id = auth.uid()
    or lower(guardian_email) = lower((select email from public.accounts where id = auth.uid()))
    or public.is_staff()
  );

-- 6. profile_photos
create policy "profile_photos_select_authorized"
  on public.profile_photos for select
  to authenticated
  using (
    public.is_profile_owner(profile_id)
    or public.is_guardian_of(profile_id)
    or public.is_staff()
    or (
      moderation_status = 'approved'
      and public.is_active_verified_user()
      and exists (
        select 1 from public.profiles p
        where p.id = profile_id and p.visibility_status = 'published'
      )
      and not public.is_blocked_between(auth.uid(), profile_id)
    )
  );

create policy "profile_photos_insert_owner"
  on public.profile_photos for insert
  to authenticated
  with check (public.can_guardian_edit_profile(profile_id));

create policy "profile_photos_update_owner_or_staff"
  on public.profile_photos for update
  to authenticated
  using (public.can_guardian_edit_profile(profile_id) or public.is_staff());

create policy "profile_photos_delete_owner"
  on public.profile_photos for delete
  to authenticated
  using (public.can_guardian_edit_profile(profile_id) or public.is_staff());

-- 7. verification_submissions
create policy "verification_select_own_or_staff"
  on public.verification_submissions for select
  to authenticated
  using (account_id = auth.uid() or public.is_staff());

create policy "verification_insert_own"
  on public.verification_submissions for insert
  to authenticated
  with check (account_id = auth.uid());

create policy "verification_update_staff"
  on public.verification_submissions for update
  to authenticated
  using (public.is_staff());

-- 8. proposals
create policy "proposals_select_parties"
  on public.proposals for select
  to authenticated
  using (
    public.is_profile_owner(sender_profile_id)
    or public.is_guardian_of(sender_profile_id)
    or public.is_profile_owner(receiver_profile_id)
    or public.is_guardian_of(receiver_profile_id)
    or public.is_staff()
  );

create policy "proposals_insert_sender"
  on public.proposals for insert
  to authenticated
  with check (
    initiated_by_account_id = auth.uid()
    and public.is_active_verified_user()
    and (public.is_profile_owner(sender_profile_id) or public.is_guardian_of(sender_profile_id))
  );

create policy "proposals_update_parties"
  on public.proposals for update
  to authenticated
  using (
    public.is_profile_owner(sender_profile_id)
    or public.is_guardian_of(sender_profile_id)
    or public.is_profile_owner(receiver_profile_id)
    or public.is_guardian_of(receiver_profile_id)
    or public.is_staff()
  );

-- 9. contact_unlocks
create policy "contact_unlocks_select_parties"
  on public.contact_unlocks for select
  to authenticated
  using (
    exists (
      select 1 from public.proposals pr
      where pr.id = proposal_id
        and (
          public.is_profile_owner(pr.sender_profile_id)
          or public.is_guardian_of(pr.sender_profile_id)
          or public.is_profile_owner(pr.receiver_profile_id)
          or public.is_guardian_of(pr.receiver_profile_id)
          or public.is_staff()
        )
    )
  );

create policy "contact_unlocks_upsert_parties"
  on public.contact_unlocks for all
  to authenticated
  using (
    exists (
      select 1 from public.proposals pr
      where pr.id = proposal_id
        and pr.status = 'accepted'
        and (
          public.is_profile_owner(pr.sender_profile_id)
          or public.is_guardian_of(pr.sender_profile_id)
          or public.is_profile_owner(pr.receiver_profile_id)
          or public.is_guardian_of(pr.receiver_profile_id)
        )
    )
  );

-- 10. shortlists
create policy "shortlists_own_all"
  on public.shortlists for all
  to authenticated
  using (account_id = auth.uid())
  with check (account_id = auth.uid());

-- 11. blocks
create policy "blocks_own_all"
  on public.blocks for all
  to authenticated
  using (blocker_account_id = auth.uid())
  with check (blocker_account_id = auth.uid());

-- 12. reports
create policy "reports_select_reporter_or_staff"
  on public.reports for select
  to authenticated
  using (reporter_account_id = auth.uid() or public.is_staff());

create policy "reports_insert_authenticated"
  on public.reports for insert
  to authenticated
  with check (reporter_account_id = auth.uid());

create policy "reports_update_staff"
  on public.reports for update
  to authenticated
  using (public.is_staff());

-- 13. notifications
create policy "notifications_select_own"
  on public.notifications for select
  to authenticated
  using (recipient_account_id = auth.uid());

create policy "notifications_update_own"
  on public.notifications for update
  to authenticated
  using (recipient_account_id = auth.uid())
  with check (recipient_account_id = auth.uid());

-- 14. moderation_audit_logs (Append-Only; No UPDATE or DELETE)
create policy "audit_logs_select_staff"
  on public.moderation_audit_logs for select
  to authenticated
  using (public.is_staff());

create policy "audit_logs_insert_staff"
  on public.moderation_audit_logs for insert
  to authenticated
  with check (public.is_staff());

-- 15. platform_settings
create policy "platform_settings_select_all"
  on public.platform_settings for select
  to anon, authenticated
  using (true);

create policy "platform_settings_modify_super_admin"
  on public.platform_settings for all
  to authenticated
  using (public.is_super_admin())
  with check (public.is_super_admin());
