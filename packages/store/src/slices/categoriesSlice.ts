import type { Category } from '@clippit/types';
import { createSlice } from '@reduxjs/toolkit';
import {
  createCategory,
  deleteCategory,
  fetchCategories,
  fetchCategoryById,
  reorderCategories,
  updateCategory,
} from '../thunks/categoriesThunks';

export type CategoriesState = {
  items: Category[];
  listStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  listError: string | null;
  saving: boolean;
};

const initialState: CategoriesState = {
  items: [],
  listStatus: 'idle',
  listError: null,
  saving: false,
};

function upsertCategory(items: Category[], category: Category): Category[] {
  const idx = items.findIndex(c => c.id === category.id);
  if (idx === -1) return [...items, category].sort((a, b) => a.sortOrder - b.sortOrder);
  const next = [...items];
  next[idx] = category;
  return next.sort((a, b) => a.sortOrder - b.sortOrder);
}

const categoriesSlice = createSlice({
  name: 'categories',
  initialState,
  reducers: {
    setCategoryOrderOptimistic(state, action: { payload: string[] }) {
      const byId = new Map(state.items.map(c => [c.id, c]));
      state.items = action.payload
        .map((id, index) => {
          const cat = byId.get(id);
          return cat ? { ...cat, sortOrder: index } : null;
        })
        .filter((c): c is Category => c != null);
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchCategories.pending, state => {
        state.listStatus = 'loading';
        state.listError = null;
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.listStatus = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        state.listStatus = 'failed';
        state.listError = action.error.message ?? '목록을 불러오지 못했습니다.';
      })
      .addCase(fetchCategoryById.fulfilled, (state, action) => {
        state.items = upsertCategory(state.items, action.payload);
      })
      .addCase(createCategory.pending, state => {
        state.saving = true;
      })
      .addCase(createCategory.fulfilled, (state, action) => {
        state.saving = false;
        state.items = upsertCategory(state.items, action.payload);
      })
      .addCase(createCategory.rejected, state => {
        state.saving = false;
      })
      .addCase(updateCategory.pending, state => {
        state.saving = true;
      })
      .addCase(updateCategory.fulfilled, (state, action) => {
        state.saving = false;
        state.items = upsertCategory(state.items, action.payload);
      })
      .addCase(updateCategory.rejected, state => {
        state.saving = false;
      })
      .addCase(deleteCategory.fulfilled, (state, action) => {
        state.items = state.items.filter(c => c.id !== action.payload);
      })
      .addCase(reorderCategories.pending, state => {
        state.saving = true;
      })
      .addCase(reorderCategories.fulfilled, (state, action) => {
        state.saving = false;
        state.items = action.payload;
      })
      .addCase(reorderCategories.rejected, state => {
        state.saving = false;
      });
  },
});

export const { setCategoryOrderOptimistic } = categoriesSlice.actions;
export default categoriesSlice.reducer;
