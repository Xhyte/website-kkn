-- KREASI CMS initial schema. Apply through SQL Editor or Supabase CLI.
-- Fail closed when CMS resource names already exist; run as one transaction.
begin;
do $$
declare object_name text;
begin
  if exists (
    select 1 from pg_type t join pg_namespace n on n.oid = t.typnamespace
    where n.nspname = 'public' and t.typname = 'publication_status'
  ) then
    raise exception 'CMS migration stopped: public.publication_status already exists; inspect before proceeding.';
  end if;
  foreach object_name in array array[
    'admin_users','village_profile','village_government','village_officials','umkm',
    'umkm_private_contacts','products','tourism','tourism_private_contacts','news',
    'announcements','events','village_potential','public_documents','galleries',
    'disaster_data','website_settings'
  ] loop
    if to_regclass(format('public.%I', object_name)) is not null then
      raise exception 'CMS migration stopped: public.% already exists; inspect before proceeding.', object_name;
    end if;
  end loop;
  if to_regprocedure('public.is_cms_admin()') is not null
     or to_regprocedure('public.set_updated_at()') is not null then
    raise exception 'CMS migration stopped: CMS helper function already exists; inspect before proceeding.';
  end if;
end $$;

create extension if not exists pgcrypto;
create type public.publication_status as enum ('draft','published','archived');

create table public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  created_at timestamptz not null default now()
);

create or replace function public.is_cms_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admin_users a where a.user_id = (select auth.uid()));
$$;
revoke all on function public.is_cms_admin() from public;
grant execute on function public.is_cms_admin() to anon, authenticated;

create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end;
$$;

create table public.village_profile (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique default 'profil-desa',
  name text not null default '',
  tagline text not null default '',
  history text not null default '',
  geography text not null default '',
  demographics jsonb not null default '{}'::jsonb,
  vision text not null default '',
  mission text[] not null default '{}',
  general_info jsonb not null default '{}'::jsonb,
  hero_image text not null default '',
  status public.publication_status not null default 'draft',
  published_at timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.village_government (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique default 'pemerintahan-desa',
  head_name text not null default '', head_title text not null default 'Kepala Desa',
  head_photo text not null default '', welcome_message text not null default '',
  term_start date, term_end date,
  structure jsonb not null default '[]'::jsonb,
  status public.publication_status not null default 'draft', published_at timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.village_officials (
  id uuid primary key default gen_random_uuid(), slug text not null unique,
  name text not null, position text not null, duties text not null default '', photo_url text not null default '',
  sort_order int not null default 0, status public.publication_status not null default 'draft', published_at timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.umkm (
  id uuid primary key default gen_random_uuid(), slug text not null unique, name text not null,
  category text not null default '', description text not null default '', address text not null default '',
  cover_image text not null default '', gallery text[] not null default '{}',
  status public.publication_status not null default 'draft', published_at timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.umkm_private_contacts (umkm_id uuid primary key references public.umkm(id) on delete cascade, contact text not null default '', updated_at timestamptz not null default now());
create table public.products (
  id uuid primary key default gen_random_uuid(), umkm_id uuid not null references public.umkm(id) on delete cascade,
  slug text not null, name text not null, description text not null default '',
  price numeric(14,2), currency char(3) not null default 'IDR', photo_url text not null default '',
  status public.publication_status not null default 'draft', published_at timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique(umkm_id, slug), check(price is null or price >= 0)
);
create table public.tourism (
  id uuid primary key default gen_random_uuid(), slug text not null unique, name text not null,
  category text not null default '', description text not null default '', location_text text not null default '',
  latitude double precision, longitude double precision, facilities text[] not null default '{}',
  opening_hours text not null default '', ticket_price numeric(14,2), access_info text not null default '',
  cover_image text not null default '', gallery text[] not null default '{}',
  status public.publication_status not null default 'draft', published_at timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  check(latitude is null or latitude between -90 and 90), check(longitude is null or longitude between -180 and 180),
  check(ticket_price is null or ticket_price >= 0)
);
create table public.tourism_private_contacts (tourism_id uuid primary key references public.tourism(id) on delete cascade, contact text not null default '', updated_at timestamptz not null default now());
create table public.news (
  id uuid primary key default gen_random_uuid(), slug text not null unique, title text not null,
  excerpt text not null default '', body text not null default '', category text not null default '',
  cover_image text not null default '', author text not null default '',
  status public.publication_status not null default 'draft', published_at timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.announcements (
  id uuid primary key default gen_random_uuid(), slug text not null unique, title text not null,
  body text not null default '', importance text not null default 'normal', starts_at timestamptz, ends_at timestamptz,
  status public.publication_status not null default 'draft', published_at timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.events (
  id uuid primary key default gen_random_uuid(), slug text not null unique, title text not null,
  description text not null default '', location_text text not null default '', starts_at timestamptz, ends_at timestamptz,
  cover_image text not null default '',
  status public.publication_status not null default 'draft', published_at timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.village_potential (
  id uuid primary key default gen_random_uuid(), slug text not null unique, title text not null,
  category text not null, description text not null default '', image_url text not null default '',
  status public.publication_status not null default 'draft', published_at timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.public_documents (
  id uuid primary key default gen_random_uuid(), slug text not null unique, title text not null,
  description text not null default '', category text not null default '', file_url text not null,
  published_at timestamptz, status public.publication_status not null default 'draft',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.galleries (
  id uuid primary key default gen_random_uuid(), slug text not null unique, title text not null,
  description text not null default '', image_url text not null, alt_text text not null default '',
  category text not null default '', status public.publication_status not null default 'draft', published_at timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.disaster_data (
  id uuid primary key default gen_random_uuid(), slug text not null unique, title text not null,
  source_name text not null, source_url text not null, geojson jsonb not null,
  metadata jsonb not null default '{}'::jsonb, reviewed_by text not null default '', reviewed_at timestamptz,
  status public.publication_status not null default 'draft', published_at timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  check(jsonb_typeof(geojson) = 'object' and geojson->>'type' = 'FeatureCollection'),
  check(status <> 'published' or (length(trim(source_name)) > 0 and source_url ~ '^https?://' and length(trim(reviewed_by)) > 0 and reviewed_at is not null))
);
create table public.website_settings (
  id uuid primary key default gen_random_uuid(), singleton boolean not null unique default true check(singleton),
  site_name text not null default 'KREASI', tagline text not null default '',
  contact_email text not null default '', contact_phone text not null default '', address text not null default '',
  social_links jsonb not null default '{}'::jsonb,
  status public.publication_status not null default 'draft', published_at timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create index on public.village_officials(status, sort_order);
create index on public.umkm(status, category);
create index on public.products(umkm_id, status);
create index on public.tourism(status, category);
create index on public.news(status, published_at desc);
create index on public.announcements(status, starts_at desc);
create index on public.events(status, starts_at);
create index on public.village_potential(status, category);

-- Content reads are publication-gated; authenticated public users have no write path.
do $$
declare t text;
begin
 foreach t in array array['village_profile','village_government','village_officials','umkm','products','tourism','news','announcements','events','village_potential','public_documents','galleries','disaster_data','website_settings'] loop
  execute format('alter table public.%I enable row level security', t);
  execute format('revoke all on public.%I from anon, authenticated', t);
  execute format('grant select on public.%I to anon, authenticated', t);
  execute format('grant insert, update, delete on public.%I to authenticated', t);
  if t = 'products' then
   execute format('create policy public_read_published on public.%I for select to anon, authenticated using (status = ''published'' and exists (select 1 from public.umkm u where u.id = umkm_id and u.status = ''published''))', t);
  else
   execute format('create policy public_read_published on public.%I for select to anon, authenticated using (status = ''published'')', t);
  end if;
  execute format('create policy admin_read_all on public.%I for select to authenticated using ((select public.is_cms_admin()))', t);
  execute format('create policy admin_insert on public.%I for insert to authenticated with check ((select public.is_cms_admin()))', t);
  execute format('create policy admin_update on public.%I for update to authenticated using ((select public.is_cms_admin())) with check ((select public.is_cms_admin()))', t);
  execute format('create policy admin_delete on public.%I for delete to authenticated using ((select public.is_cms_admin()))', t);
  execute format('create trigger set_updated_at before update on public.%I for each row execute function public.set_updated_at()', t);
 end loop;
end $$;

alter table public.umkm_private_contacts enable row level security;
revoke all on public.umkm_private_contacts from anon, authenticated;
grant select, insert, update, delete on public.umkm_private_contacts to authenticated;
create policy admin_umkm_private_all on public.umkm_private_contacts for all to authenticated using ((select public.is_cms_admin())) with check ((select public.is_cms_admin()));
alter table public.tourism_private_contacts enable row level security;
revoke all on public.tourism_private_contacts from anon, authenticated;
grant select, insert, update, delete on public.tourism_private_contacts to authenticated;
create policy admin_tourism_private_all on public.tourism_private_contacts for all to authenticated using ((select public.is_cms_admin())) with check ((select public.is_cms_admin()));

alter table public.admin_users enable row level security;
revoke all on public.admin_users from anon, authenticated;
grant select on public.admin_users to authenticated;
create policy admins_read_self on public.admin_users for select to authenticated using (user_id = (select auth.uid()));

commit;

