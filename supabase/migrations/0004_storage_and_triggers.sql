-- ============================================================================
-- 0004_storage_and_triggers.sql
-- Dawah Nikah: Private Storage Buckets, Auth Sync & Safety Triggers
-- ============================================================================

-- 1. Sync new auth.users signups into public.accounts
create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  requested_role text;
  final_role public.account_role;
  muslim_flag boolean;
  bd_flag boolean;
  lang text;
begin
  requested_role := coalesce(new.raw_user_meta_data->>'intended_role', 'candidate');
  if requested_role = 'guardian' then
    final_role := 'guardian';
  else
    final_role := 'candidate';
  end if;

  muslim_flag := coalesce((new.raw_user_meta_data->>'is_muslim_attested')::boolean, false);
  bd_flag := coalesce((new.raw_user_meta_data->>'is_bangladesh_eligible')::boolean, false);
  lang := case when (new.raw_user_meta_data->>'preferred_language') = 'bn' then 'bn' else 'en' end;

  insert into public.accounts (
    id,
    email,
    role,
    account_status,
    is_muslim_attested,
    is_bangladesh_eligible,
    preferred_language,
    terms_accepted_at,
    email_verified_at
  )
  values (
    new.id,
    coalesce(new.email, ''),
    final_role,
    'onboarding',
    muslim_flag,
    bd_flag,
    lang,
    now(),
    new.email_confirmed_at
  )
  on conflict (id) do update
    set email = excluded.email,
        email_verified_at = coalesce(public.accounts.email_verified_at, excluded.email_verified_at);

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_auth_user();

create or replace function public.handle_auth_user_updated()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.accounts
  set email = coalesce(new.email, email),
      email_verified_at = coalesce(email_verified_at, new.email_confirmed_at)
  where id = new.id;
  return new;
end;
$$;

drop trigger if exists on_auth_user_updated on auth.users;
create trigger on_auth_user_updated
  after update of email, email_confirmed_at on auth.users
  for each row execute function public.handle_auth_user_updated();

-- 2. Critical Underage Report Escalation Trigger
create or replace function public.handle_underage_report_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.category = 'underage_concern' then
    new.priority := 'critical';
    if new.target_profile_id is not null then
      update public.profiles
      set visibility_status = 'suspended_review',
          moderation_notes = coalesce(moderation_notes || E'\n', '') ||
            '[AUTO] Suspended pending underage concern review at ' || now()::text
      where id = new.target_profile_id
        and visibility_status = 'published';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_underage_report_escalation on public.reports;
create trigger trg_underage_report_escalation
  before insert on public.reports
  for each row execute function public.handle_underage_report_escalation();

-- 3. Private Storage Buckets (ZERO public URLs)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'profile-photos',
  'profile-photos',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
  set public = false,
      file_size_limit = 5242880,
      allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'verification-docs',
  'verification-docs',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
)
on conflict (id) do update
  set public = false,
      file_size_limit = 5242880,
      allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];

-- Storage RLS: Only authenticated users can upload into their own folder (<user_id>/...)
-- Reads happen exclusively via server-mediated signed URLs (service role after auth checks) or owner/staff checks
create policy "storage_profile_photos_owner_insert"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'profile-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "storage_profile_photos_owner_delete"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'profile-photos'
    and ((storage.foldername(name))[1] = auth.uid()::text or public.is_staff())
  );

create policy "storage_verification_docs_owner_insert"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'verification-docs'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "storage_verification_docs_staff_read"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'verification-docs'
    and ((storage.foldername(name))[1] = auth.uid()::text or public.is_staff())
  );
