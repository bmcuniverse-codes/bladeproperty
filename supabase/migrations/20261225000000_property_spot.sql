begin;
-- Preserve existing accounts, files and applications.
create table if not exists public.spot_mail (
  event_id uuid not null,
  kind text not null check(kind in ('welcome','receipt')),
  owner uuid not null references auth.users(id) on delete cascade,
  retry_at timestamptz not null default now(),
  sent_at timestamptz,
  primary key (kind,event_id)
);
alter table public.spot_mail enable row level security;
revoke all on public.spot_mail from public,anon,authenticated;
grant all on public.spot_mail to service_role;
create index if not exists pending_spot_mail on public.spot_mail(owner,retry_at) where sent_at is null;
create or replace function public.queue_spot_mail() returns trigger language plpgsql
security definer set search_path = '' as $$
begin
  if tg_table_schema='auth' then
    if new.email is not null and coalesce(new.raw_app_meta_data->>'created_by_leasing','false') <> 'true' then
      insert into public.spot_mail(event_id,kind,owner) values(new.id,'welcome',new.id) on conflict do nothing;
    end if;
  else
    insert into public.spot_mail(event_id,kind,owner) values(new.id,'receipt',new.owner) on conflict do nothing;
  end if;
  return new;
end $$;
revoke all on function public.queue_spot_mail() from public,anon,authenticated;
drop trigger if exists spot_welcome on auth.users;
create trigger spot_welcome after insert on auth.users for each row execute function public.queue_spot_mail();
drop trigger if exists spot_receipt on public.applications;
create trigger spot_receipt after insert on public.applications for each row execute function public.queue_spot_mail();

-- Leave staff-configured contacts, images, addresses and payment instructions intact.
update public.rental_settings set settings =
  (settings - 'logo') || jsonb_build_object('organization','Property Spot','logo','')
where id=1 and lower(replace(settings->>'organization',' ',''))='propertyhub';
-- Reapply the private document limit to support upgrades from either prior version.
do $$
begin
  update storage.buckets
     set public=false,
         file_size_limit=20971520,
         allowed_mime_types=array[
           'application/pdf','image/jpeg','image/png','image/webp','image/gif',
           'image/heic','image/heif','image/avif','image/bmp','image/tiff',
           'image/jxl','image/jp2'
         ]
   where id='evidence';
  if not found then
    raise exception 'Private evidence bucket missing. Check the project and base migration.';
  end if;
end $$;
commit;
