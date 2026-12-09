import type { Category } from '@clippit/types';
import { createAsyncThunk } from '@reduxjs/toolkit';
import type { AppThunkExtra } from '../thunkExtra';

function rejectMessage(result: { ok: false; error: { message: string } }): never {
  throw new Error(result.error.message);
}

export const fetchCategories = createAsyncThunk<Category[], void, { extra: AppThunkExtra }>(
  'categories/fetchAll',
  async (_, { extra }) => {
    const result = await extra.categories.listByUser();
    if (!result.ok) rejectMessage(result);
    return result.data;
  }
);

export const fetchCategoryById = createAsyncThunk<Category, string, { extra: AppThunkExtra }>(
  'categories/fetchById',
  async (id, { extra }) => {
    const result = await extra.categories.getById(id);
    if (!result.ok) rejectMessage(result);
    return result.data;
  }
);

export const createCategory = createAsyncThunk<
  Category,
  { name: string; color: string },
  { extra: AppThunkExtra }
>('categories/create', async (input, { extra }) => {
  const result = await extra.categories.create(input);
  if (!result.ok) rejectMessage(result);
  return result.data;
});

export const updateCategory = createAsyncThunk<
  Category,
  { id: string; name?: string; color?: string },
  { extra: AppThunkExtra }
>('categories/update', async ({ id, ...input }, { extra }) => {
  const result = await extra.categories.update(id, input);
  if (!result.ok) rejectMessage(result);
  return result.data;
});

export const deleteCategory = createAsyncThunk<string, string, { extra: AppThunkExtra }>(
  'categories/delete',
  async (id, { extra }) => {
    const result = await extra.categories.delete(id);
    if (!result.ok) rejectMessage(result);
    return id;
  }
);

export const reorderCategories = createAsyncThunk<Category[], string[], { extra: AppThunkExtra }>(
  'categories/reorder',
  async (orderedIds, { extra }) => {
    const result = await extra.categories.reorder(orderedIds);
    if (!result.ok) rejectMessage(result);
    return result.data;
  }
);
