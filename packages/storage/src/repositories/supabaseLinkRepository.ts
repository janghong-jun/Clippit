import type { Link } from '@clippit/types';
import type { SupabaseClient } from '@supabase/supabase-js';
import { mapPostgrestError } from '../supabase/mapError';
import { mapLinkRow, type LinkRow } from '../supabase/mapRow';
import type { CreateLinkInput, LinkRepository, RepositoryResult, UpdateLinkInput } from './types';

export function createSupabaseLinkRepository(client: SupabaseClient): LinkRepository {
  return {
    listByCategory,
    getById,
    create,
    update,
    delete: remove,
    move,
    reorder,
  };

  async function requireUserId(): Promise<RepositoryResult<string>> {
    const { data, error } = await client.auth.getUser();
    if (error) {
      return { ok: false, error: { code: 'UNAUTHORIZED', message: error.message } };
    }
    if (!data.user) {
      return { ok: false, error: { code: 'UNAUTHORIZED', message: '로그인이 필요합니다.' } };
    }
    return { ok: true, data: data.user.id };
  }

  async function nextSortOrder(
    categoryId: string,
    userId: string
  ): Promise<RepositoryResult<number>> {
    const { data, error } = await client
      .from('links')
      .select('sort_order')
      .eq('category_id', categoryId)
      .eq('user_id', userId)
      .order('sort_order', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) return { ok: false, error: mapPostgrestError(error) };
    const current = data as LinkRow | null;
    return { ok: true, data: current ? current.sort_order + 1 : 0 };
  }

  async function listByCategory(categoryId: string): Promise<RepositoryResult<Link[]>> {
    const user = await requireUserId();
    if (!user.ok) return user;

    const { data, error } = await client
      .from('links')
      .select('*')
      .eq('category_id', categoryId)
      .eq('user_id', user.data)
      .order('sort_order', { ascending: true });

    if (error) return { ok: false, error: mapPostgrestError(error) };
    return { ok: true, data: (data as LinkRow[]).map(mapLinkRow) };
  }

  async function getById(id: string): Promise<RepositoryResult<Link>> {
    const user = await requireUserId();
    if (!user.ok) return user;

    const { data, error } = await client
      .from('links')
      .select('*')
      .eq('id', id)
      .eq('user_id', user.data)
      .maybeSingle();

    if (error) return { ok: false, error: mapPostgrestError(error) };
    if (!data)
      return { ok: false, error: { code: 'NOT_FOUND', message: '링크를 찾을 수 없습니다.' } };
    return { ok: true, data: mapLinkRow(data as LinkRow) };
  }

  async function create(input: CreateLinkInput): Promise<RepositoryResult<Link>> {
    const user = await requireUserId();
    if (!user.ok) return user;

    const order = await nextSortOrder(input.categoryId, user.data);
    if (!order.ok) return order;

    const { data, error } = await client
      .from('links')
      .insert({
        user_id: user.data,
        category_id: input.categoryId,
        link_type: input.linkType,
        video_id: input.videoId,
        playlist_id: input.playlistId,
        url: input.url,
        title: input.title.slice(0, 200),
        thumbnail_url: input.thumbnailUrl.slice(0, 2048),
        memo: (input.memo ?? '').slice(0, 2000),
        sort_order: order.data,
      })
      .select('*')
      .single();

    if (error) {
      if (error.code === '23505') {
        return {
          ok: false,
          error: { code: 'CONFLICT', message: '이 카테고리에 같은 영상·재생목록이 이미 있습니다.' },
        };
      }
      return { ok: false, error: mapPostgrestError(error) };
    }
    return { ok: true, data: mapLinkRow(data as LinkRow) };
  }

  async function update(id: string, input: UpdateLinkInput): Promise<RepositoryResult<Link>> {
    const existing = await getById(id);
    if (!existing.ok) return existing;

    if (input.categoryId && input.categoryId !== existing.data.categoryId) {
      return move(id, input.categoryId);
    }

    const patch: Record<string, string> = {};
    if (input.title !== undefined) patch.title = input.title.slice(0, 200);
    if (input.thumbnailUrl !== undefined) patch.thumbnail_url = input.thumbnailUrl.slice(0, 2048);
    if (input.memo !== undefined) patch.memo = input.memo.slice(0, 2000);
    if (input.url !== undefined) patch.url = input.url.slice(0, 2048);

    if (Object.keys(patch).length === 0) {
      return existing;
    }

    const { data, error } = await client
      .from('links')
      .update(patch)
      .eq('id', id)
      .eq('user_id', existing.data.userId)
      .select('*')
      .single();

    if (error) return { ok: false, error: mapPostgrestError(error) };
    return { ok: true, data: mapLinkRow(data as LinkRow) };
  }

  async function remove(id: string): Promise<RepositoryResult<void>> {
    const existing = await getById(id);
    if (!existing.ok) return existing;

    const { error } = await client
      .from('links')
      .delete()
      .eq('id', id)
      .eq('user_id', existing.data.userId);
    if (error) return { ok: false, error: mapPostgrestError(error) };
    return { ok: true, data: undefined };
  }

  async function move(
    linkId: string,
    targetCategoryId: string,
    sortOrder?: number
  ): Promise<RepositoryResult<Link>> {
    const existing = await getById(linkId);
    if (!existing.ok) return existing;

    let nextOrder = sortOrder;
    if (nextOrder === undefined) {
      const order = await nextSortOrder(targetCategoryId, existing.data.userId);
      if (!order.ok) return order;
      nextOrder = order.data;
    }

    const { data, error } = await client
      .from('links')
      .update({
        category_id: targetCategoryId,
        sort_order: nextOrder,
      })
      .eq('id', linkId)
      .eq('user_id', existing.data.userId)
      .select('*')
      .single();

    if (error) {
      if (error.code === '23505') {
        return {
          ok: false,
          error: { code: 'CONFLICT', message: '옮기려는 카테고리에 같은 항목이 이미 있습니다.' },
        };
      }
      return { ok: false, error: mapPostgrestError(error) };
    }
    return { ok: true, data: mapLinkRow(data as LinkRow) };
  }

  async function reorder(
    categoryId: string,
    orderedIds: string[]
  ): Promise<RepositoryResult<Link[]>> {
    if (orderedIds.length === 0) {
      return listByCategory(categoryId);
    }

    const user = await requireUserId();
    if (!user.ok) return user;

    const { error } = await client.rpc('reorder_links', {
      p_category_id: categoryId,
      p_ordered_ids: orderedIds,
    });

    if (error) return { ok: false, error: mapPostgrestError(error) };
    return listByCategory(categoryId);
  }
}
