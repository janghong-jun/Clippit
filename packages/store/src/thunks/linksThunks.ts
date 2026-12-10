import type { Link } from '@clippit/types';
import type { CreateLinkInput, UpdateLinkInput } from '@clippit/storage';
import { createAsyncThunk } from '@reduxjs/toolkit';
import type { AppThunkExtra } from '../thunkExtra';

function rejectMessage(result: { ok: false; error: { message: string } }): never {
  throw new Error(result.error.message);
}

export const fetchAllLinks = createAsyncThunk<
  Record<string, Link[]>,
  void,
  { extra: AppThunkExtra }
>('links/fetchAll', async (_, { extra }) => {
  const result = await extra.links.listByUser();
  if (!result.ok) rejectMessage(result);

  const byCategory: Record<string, Link[]> = {};
  for (const link of result.data) {
    const bucket = byCategory[link.categoryId] ?? [];
    bucket.push(link);
    byCategory[link.categoryId] = bucket;
  }
  for (const links of Object.values(byCategory)) {
    links.sort((a, b) => a.sortOrder - b.sortOrder);
  }
  return byCategory;
});

export const fetchLinksByCategory = createAsyncThunk<
  { categoryId: string; links: Link[] },
  string,
  { extra: AppThunkExtra }
>('links/fetchByCategory', async (categoryId, { extra }) => {
  const result = await extra.links.listByCategory(categoryId);
  if (!result.ok) rejectMessage(result);
  return { categoryId, links: result.data };
});

export const fetchLinkById = createAsyncThunk<Link, string, { extra: AppThunkExtra }>(
  'links/fetchById',
  async (id, { extra }) => {
    const result = await extra.links.getById(id);
    if (!result.ok) rejectMessage(result);
    return result.data;
  }
);

export const createLink = createAsyncThunk<Link, CreateLinkInput, { extra: AppThunkExtra }>(
  'links/create',
  async (input, { extra }) => {
    const result = await extra.links.create(input);
    if (!result.ok) rejectMessage(result);
    return result.data;
  }
);

export const updateLink = createAsyncThunk<
  Link,
  { id: string } & UpdateLinkInput,
  { extra: AppThunkExtra }
>('links/update', async ({ id, ...input }, { extra }) => {
  const result = await extra.links.update(id, input);
  if (!result.ok) rejectMessage(result);
  return result.data;
});

export const deleteLink = createAsyncThunk<
  { id: string; categoryId: string },
  string,
  { extra: AppThunkExtra }
>('links/delete', async (id, { extra }) => {
  const existing = await extra.links.getById(id);
  if (!existing.ok) rejectMessage(existing);
  const result = await extra.links.delete(id);
  if (!result.ok) rejectMessage(result);
  return { id, categoryId: existing.data.categoryId };
});

export const reorderLinks = createAsyncThunk<
  { categoryId: string; links: Link[] },
  { categoryId: string; orderedIds: string[] },
  { extra: AppThunkExtra }
>('links/reorder', async ({ categoryId, orderedIds }, { extra }) => {
  const result = await extra.links.reorder(categoryId, orderedIds);
  if (!result.ok) rejectMessage(result);
  return { categoryId, links: result.data };
});
