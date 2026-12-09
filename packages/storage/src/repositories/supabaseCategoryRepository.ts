import { validateCategoryInput } from '@clippit/core';
import type { Category } from '@clippit/types';
import type { SupabaseClient } from '@supabase/supabase-js';
import { mapPostgrestError } from '../supabase/mapError';
import { mapCategoryRow, type CategoryRow } from '../supabase/mapRow';
import type { CategoryRepository, RepositoryResult } from './types';

export function createSupabaseCategoryRepository(client: SupabaseClient): CategoryRepository {
  return {
    listByUser,
    getById,
    create,
    update,
    delete: remove,
    reorder,
  };

  async function requireUserId(): Promise<RepositoryResult<string>> {
    const { data, error } = await client.auth.getUser();
    if (error) {
      return { ok: false, error: { code: 'UNAUTHORIZED', message: error.message } };
    }
    if (!data.user)
      return { ok: false, error: { code: 'UNAUTHORIZED', message: '로그인이 필요합니다.' } };
    return { ok: true, data: data.user.id };
  }

  async function listByUser(): Promise<RepositoryResult<Category[]>> {
    const user = await requireUserId();
    if (!user.ok) return user;

    const { data, error } = await client
      .from('categories')
      .select('*')
      .eq('user_id', user.data)
      .order('sort_order', { ascending: true });

    if (error) return { ok: false, error: mapPostgrestError(error) };
    return { ok: true, data: (data as CategoryRow[]).map(mapCategoryRow) };
  }

  async function getById(id: string): Promise<RepositoryResult<Category>> {
    const user = await requireUserId();
    if (!user.ok) return user;

    const { data, error } = await client
      .from('categories')
      .select('*')
      .eq('id', id)
      .eq('user_id', user.data)
      .maybeSingle();

    if (error) return { ok: false, error: mapPostgrestError(error) };
    if (!data)
      return { ok: false, error: { code: 'NOT_FOUND', message: '카테고리를 찾을 수 없습니다.' } };
    return { ok: true, data: mapCategoryRow(data as CategoryRow) };
  }

  async function create(input: {
    name: string;
    color: string;
  }): Promise<RepositoryResult<Category>> {
    const parsed = validateCategoryInput(input);
    if (!parsed.ok) return { ok: false, error: { code: 'VALIDATION', message: parsed.message } };

    const user = await requireUserId();
    if (!user.ok) return user;

    const { data: maxRow, error: maxError } = await client
      .from('categories')
      .select('sort_order')
      .eq('user_id', user.data)
      .order('sort_order', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (maxError) return { ok: false, error: mapPostgrestError(maxError) };

    const nextOrder =
      maxRow && typeof (maxRow as CategoryRow).sort_order === 'number'
        ? (maxRow as CategoryRow).sort_order + 1
        : 0;

    const { data, error } = await client
      .from('categories')
      .insert({
        user_id: user.data,
        name: parsed.name,
        color: parsed.color,
        sort_order: nextOrder,
      })
      .select('*')
      .single();

    if (error) return { ok: false, error: mapPostgrestError(error) };
    return { ok: true, data: mapCategoryRow(data as CategoryRow) };
  }

  async function update(
    id: string,
    input: { name?: string; color?: string }
  ): Promise<RepositoryResult<Category>> {
    const existing = await getById(id);
    if (!existing.ok) return existing;

    const parsed = validateCategoryInput({
      name: input.name ?? existing.data.name,
      color: input.color ?? existing.data.color,
    });
    if (!parsed.ok) return { ok: false, error: { code: 'VALIDATION', message: parsed.message } };

    const { data, error } = await client
      .from('categories')
      .update({ name: parsed.name, color: parsed.color })
      .eq('id', id)
      .eq('user_id', existing.data.userId)
      .select('*')
      .single();

    if (error) return { ok: false, error: mapPostgrestError(error) };
    return { ok: true, data: mapCategoryRow(data as CategoryRow) };
  }

  async function remove(id: string): Promise<RepositoryResult<void>> {
    const existing = await getById(id);
    if (!existing.ok) return existing;

    const { error } = await client
      .from('categories')
      .delete()
      .eq('id', id)
      .eq('user_id', existing.data.userId);

    if (error) return { ok: false, error: mapPostgrestError(error) };
    return { ok: true, data: undefined };
  }

  async function reorder(orderedIds: string[]): Promise<RepositoryResult<Category[]>> {
    if (orderedIds.length === 0) {
      return listByUser();
    }

    const user = await requireUserId();
    if (!user.ok) return user;

    const { error } = await client.rpc('reorder_categories', {
      p_ordered_ids: orderedIds,
    });

    if (error) return { ok: false, error: mapPostgrestError(error) };
    return listByUser();
  }
}
