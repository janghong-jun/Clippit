-- 카테고리별 최근 썸네일 N개 (단일 쿼리, N+1 방지)
create or replace function public.recent_thumbnails_per_category(p_per_category int default 4)
returns table (
  category_id uuid,
  thumbnail_url text
)
language sql
stable
security invoker
set search_path = public
as $$
  select ranked.category_id, ranked.thumbnail_url
  from (
    select
      l.category_id,
      l.thumbnail_url,
      row_number() over (partition by l.category_id order by l.created_at desc) as rn
    from public.links l
    where l.user_id = auth.uid()
      and coalesce(trim(l.thumbnail_url), '') <> ''
  ) ranked
  where ranked.rn <= greatest(p_per_category, 1);
$$;

grant execute on function public.recent_thumbnails_per_category(int) to authenticated;