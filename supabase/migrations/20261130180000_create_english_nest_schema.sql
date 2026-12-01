create table public.entries (
  owner_id uuid not null default auth.uid()
    references auth.users (id) on delete cascade,
  id text not null default gen_random_uuid()::text check (btrim(id) <> ''),
  kind text not null
    check (kind in ('vocabulary', 'listening', 'drama', 'notes')),
  format text check (format in ('word', 'phrase', 'collection', 'dialogue', 'template')),
  title text not null check (btrim(title) <> ''),
  summary text,
  body text not null default '',
  translation text,
  expressions jsonb not null default '[]'::jsonb
    check (jsonb_typeof(expressions) = 'array'),
  details jsonb not null default '{}'::jsonb
    check (jsonb_typeof(details) = 'object'),
  revision integer not null default 1 check (revision > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (owner_id, id),
  check (kind = 'vocabulary' or format is null),
  check (btrim(body) <> '' or (format is not distinct from 'collection' and expressions <> '[]'::jsonb))
);

create index english_nest_entries_listing_idx
  on public.entries (owner_id, kind, updated_at desc, id);

create table public.tags (
  owner_id uuid not null default auth.uid()
    references auth.users (id) on delete cascade,
  id uuid not null default gen_random_uuid(),
  name text not null check (name = btrim(name) and name <> ''),
  primary key (owner_id, id),
  unique (owner_id, name)
);

create table public.entry_tags (
  owner_id uuid not null default auth.uid(),
  entry_id text not null,
  tag_id uuid not null,
  primary key (owner_id, entry_id, tag_id),
  foreign key (owner_id, entry_id)
    references public.entries (owner_id, id) on delete cascade,
  foreign key (owner_id, tag_id)
    references public.tags (owner_id, id) on delete cascade
);

create index english_nest_entry_tags_by_tag_idx
  on public.entry_tags (owner_id, tag_id, entry_id);

create table public.media_assets (
  owner_id uuid not null default auth.uid(),
  id uuid not null default gen_random_uuid(),
  entry_id text not null,
  role text not null check (role in ('audio', 'video', 'cover')),
  object_path text not null,
  original_name text not null check (btrim(original_name) <> ''),
  mime_type text not null check (btrim(mime_type) <> ''),
  size_bytes bigint not null check (size_bytes > 0),
  created_at timestamptz not null default now(),
  primary key (owner_id, id),
  unique (owner_id, entry_id, role),
  unique (object_path),
  check (
    split_part(object_path, '/', 1) = owner_id::text
    and split_part(object_path, '/', 2) <> ''
  ),
  foreign key (owner_id, entry_id)
    references public.entries (owner_id, id) on delete cascade
);

alter table public.entries enable row level security;
alter table public.tags enable row level security;
alter table public.entry_tags enable row level security;
alter table public.media_assets enable row level security;

revoke all privileges on public.entries, public.tags, public.entry_tags, public.media_assets
  from public, anon, authenticated;
grant select, insert, update, delete
  on public.entries, public.tags, public.entry_tags, public.media_assets
  to authenticated;

create policy english_nest_entries_owner
  on public.entries for all to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

create policy english_nest_tags_owner
  on public.tags for all to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

create policy english_nest_entry_tags_owner
  on public.entry_tags for all to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

create policy english_nest_media_assets_owner
  on public.media_assets for all to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

do $$
begin
  if exists (
    select 1 from storage.buckets
    where id = 'english-nest-media' and public
  ) then
    raise exception 'The english-nest-media bucket must be private';
  end if;
end;
$$;

-- Restrict this bucket even when another permissive policy applies to Storage.
create policy english_nest_storage_owner_guard
  on storage.objects as restrictive for all to anon, authenticated
  using (
    bucket_id <> 'english-nest-media'
    or (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id <> 'english-nest-media'
    or (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy english_nest_storage_select
  on storage.objects for select to authenticated
  using (
    bucket_id = 'english-nest-media'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy english_nest_storage_insert
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'english-nest-media'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
