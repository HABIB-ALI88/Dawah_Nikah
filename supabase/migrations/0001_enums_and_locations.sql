-- ============================================================================
-- 0001_enums_and_locations.sql
-- Dawah Nikah: Extensions, Enums, Utility Functions, and Bangladesh Locations
-- ============================================================================

create extension if not exists "pgcrypto";

-- Custom Enums
do $$ begin
  create type public.account_role as enum (
    'candidate',
    'guardian',
    'moderator',
    'super_admin'
  );
exception
  when duplicate_object then null;
end $$;

do $$ begin
  create type public.account_status_enum as enum (
    'onboarding',
    'pending_verification',
    'active',
    'suspended',
    'banned',
    'deactivated',
    'deletion_requested'
  );
exception
  when duplicate_object then null;
end $$;

-- Generic updated_at trigger function
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Sequence for human-readable biodata codes (non-trivial offset)
create sequence if not exists public.biodata_code_seq start 10042 increment 1;

create or replace function public.generate_biodata_code()
returns text
language plpgsql
as $$
declare
  seq_val bigint;
  suffix text;
begin
  seq_val := nextval('public.biodata_code_seq');
  suffix := upper(substr(encode(gen_random_bytes(2), 'hex'), 1, 2));
  return 'DN-BD-' || lpad(seq_val::text, 5, '0') || suffix;
end;
$$;

-- Bangladesh Administrative Locations (Divisions, Districts, Upazilas)
create table if not exists public.bd_locations (
  id serial primary key,
  division_en text not null,
  division_bn text not null,
  district_en text not null,
  district_bn text not null,
  upazila_en text,
  upazila_bn text,
  created_at timestamptz not null default now()
);

create unique index if not exists idx_bd_locations_unique
  on public.bd_locations (division_en, district_en, coalesce(upazila_en, ''));

create index if not exists idx_bd_locations_division
  on public.bd_locations (division_en);

create index if not exists idx_bd_locations_district
  on public.bd_locations (district_en);
