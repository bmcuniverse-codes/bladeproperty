create table public.applications(
 id uuid primary key,
 owner uuid not null references auth.users(id),
 data jsonb not null,
 ssn_box text,
 status text not null default 'In review' check(status in ('In review','Processing','Cleared','Declined')),
 charges jsonb not null default '[]',
 revision int not null default 0,
 created_at timestamptz not null default now()
);
create index applications_by_owner on public.applications(owner,created_at desc);
create table public.rental_settings(id int primary key check(id=1), settings jsonb not null);
create table public.rental_staff(id uuid primary key references auth.users(id) on delete cascade);
create table public.rental_audit(id bigint generated always as identity primary key,actor uuid,action text,application uuid,created_at timestamptz default now());
alter table public.applications enable row level security;
alter table public.rental_settings enable row level security;
alter table public.rental_staff enable row level security;
alter table public.rental_audit enable row level security;
revoke all on public.applications,public.rental_settings,public.rental_staff,public.rental_audit from public, anon, authenticated;
grant all on public.applications,public.rental_settings,public.rental_staff,public.rental_audit to service_role;
grant select(id,owner,status,created_at) on public.applications to authenticated;
create policy read_self on public.applications for select to authenticated using (owner=(select auth.uid()));
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('evidence','evidence',false,8388608,array['application/pdf','image/jpeg','image/png']);
-- Only the Edge Function can issue path-scoped upload and download tokens.
create policy evidence_no_client_access on storage.objects as restrictive
 for all to anon, authenticated using (bucket_id <> 'evidence') with check (bucket_id <> 'evidence');
create index rental_audit_recent on public.rental_audit(actor,action,created_at desc);
