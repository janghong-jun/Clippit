-- Clippit initial schema + RLS + reorder RPC
-- Playlist: link_type discriminator (docs/03-schema-playlist.md)

create type public.link_type as enum ('video', 'playlist');

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 50),
  color text not null check (color ~ '^#[0-9A-Fa-f]{6}$'),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index categories_user_id_sort_idx
  on public.categories (user_id, sort_order);

create table public.links (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  category_id uuid not null references public.categories (id) on delete cascade,
  link_type public.link_type not null default 'video',
  video_id text check (video_id is null or char_length(video_id) between 6 and 20),
  playlist_id text check (playlist_id is null or char_length(playlist_id) between 2 and 64),
  url text not null check (char_length(url) <= 2048),
  title text not null default '' check (char_length(title) <= 200),
  thumbnail_url text not null default '' check (char_length(thumbnail_url) <= 2048),
  memo text not null default '' check (char_length(memo) <= 2000),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint links_type_shape check (
    (
      link_type = 'video'
      and video_id is not null
      and playlist_id is null
    )
    or (
      link_type = 'playlist'
      and playlist_id is not null
    )
  )
);

-- 카테고리 내 동영상 / 재생목록 각각 중복 방지
create unique index links_unique_video_per_category
  on public.links (category_id, video_id)
  where link_type = 'video' and video_id is not null;

create unique index links_unique_playlist_per_category
  on public.links (category_id, playlist_id)
  where link_type = 'playlist' and playlist_id is not null;

create index links_user_id_idx on public.links (user_id);
create index links_category_id_sort_idx on public.links (category_id, sort_order);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger categories_set_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();

create trigger links_set_updated_at
  before update on public.links
  for each row execute function public.set_updated_at();

-- 정렬 일괄 갱신 (트랜잭션)
create or replace function public.reorder_categories(p_ordered_ids uuid[])
returns void
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_count int;
begin
  if v_uid is null then
    raise exception 'not authenticated';
  end if;

  select count(*) into v_count
  from public.categories c
  where c.user_id = v_uid and c.id = any (p_ordered_ids);

  if v_count <> coalesce(array_length(p_ordered_ids, 1), 0) then
    raise exception 'invalid category ids for user';
  end if;

  update public.categories c
  set sort_order = o.ord
  from unnest(p_ordered_ids) with ordinality as o(id, ord)
  where c.id = o.id and c.user_id = v_uid;
end;
$$;

create or replace function public.reorder_links(p_category_id uuid, p_ordered_ids uuid[])
returns void
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_count int;
begin
  if v_uid is null then
    raise exception 'not authenticated';
  end if;

  if not exists (
    select 1 from public.categories c
    where c.id = p_category_id and c.user_id = v_uid
  ) then
    raise exception 'category not found';
  end if;

  select count(*) into v_count
  from public.links l
  where l.user_id = v_uid
    and l.category_id = p_category_id
    and l.id = any (p_ordered_ids);

  if v_count <> coalesce(array_length(p_ordered_ids, 1), 0) then
    raise exception 'invalid link ids for category';
  end if;

  update public.links l
  set sort_order = o.ord
  from unnest(p_ordered_ids) with ordinality as o(id, ord)
  where l.id = o.id
    and l.user_id = v_uid
    and l.category_id = p_category_id;
end;
$$;

grant execute on function public.reorder_categories(uuid[]) to authenticated;
grant execute on function public.reorder_links(uuid, uuid[]) to authenticated;

alter table public.categories enable row level security;
alter table public.links enable row level security;

create policy "categories_select_own"
  on public.categories for select
  using (user_id = auth.uid());

create policy "categories_insert_own"
  on public.categories for insert
  with check (user_id = auth.uid());

create policy "categories_update_own"
  on public.categories for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "categories_delete_own"
  on public.categories for delete
  using (user_id = auth.uid());

create policy "links_select_own"
  on public.links for select
  using (user_id = auth.uid());

create policy "links_insert_own"
  on public.links for insert
  with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.categories c
      where c.id = category_id and c.user_id = auth.uid()
    )
  );

create policy "links_update_own"
  on public.links for update
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.categories c
      where c.id = category_id and c.user_id = auth.uid()
    )
  );

create policy "links_delete_own"
  on public.links for delete
  using (user_id = auth.uid());