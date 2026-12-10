import type { Link } from '@clippit/types';
import { createSlice } from '@reduxjs/toolkit';
import {
  createLink,
  deleteLink,
  fetchAllLinks,
  fetchLinkById,
  fetchLinksByCategory,
  reorderLinks,
  updateLink,
} from '../thunks/linksThunks';

export type LinksState = {
  byCategoryId: Record<string, Link[]>;
  listStatus: Record<string, 'idle' | 'loading' | 'succeeded' | 'failed'>;
  listError: Record<string, string | null>;
  allLinksStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  allLinksError: string | null;
  saving: boolean;
};

const initialState: LinksState = {
  byCategoryId: {},
  listStatus: {},
  listError: {},
  allLinksStatus: 'idle',
  allLinksError: null,
  saving: false,
};

function upsertInCategory(items: Link[], link: Link): Link[] {
  const idx = items.findIndex(l => l.id === link.id);
  const next = idx === -1 ? [...items, link] : items.map((l, i) => (i === idx ? link : l));
  return next.sort((a, b) => a.sortOrder - b.sortOrder);
}

const linksSlice = createSlice({
  name: 'links',
  initialState,
  reducers: {
    setLinkOrderOptimistic(
      state,
      action: { payload: { categoryId: string; orderedIds: string[] } }
    ) {
      const { categoryId, orderedIds } = action.payload;
      const current = state.byCategoryId[categoryId] ?? [];
      const byId = new Map(current.map(l => [l.id, l]));
      state.byCategoryId[categoryId] = orderedIds
        .map((id, index) => {
          const link = byId.get(id);
          return link ? { ...link, sortOrder: index } : null;
        })
        .filter((l): l is Link => l != null);
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchAllLinks.pending, state => {
        state.allLinksStatus = 'loading';
        state.allLinksError = null;
      })
      .addCase(fetchAllLinks.fulfilled, (state, action) => {
        state.allLinksStatus = 'succeeded';
        for (const [categoryId, links] of Object.entries(action.payload)) {
          state.byCategoryId[categoryId] = links;
          state.listStatus[categoryId] = 'succeeded';
          state.listError[categoryId] = null;
        }
      })
      .addCase(fetchAllLinks.rejected, (state, action) => {
        state.allLinksStatus = 'failed';
        state.allLinksError = action.error.message ?? '링크를 불러오지 못했습니다.';
      })
      .addCase(fetchLinksByCategory.pending, (state, action) => {
        state.listStatus[action.meta.arg] = 'loading';
        state.listError[action.meta.arg] = null;
      })
      .addCase(fetchLinksByCategory.fulfilled, (state, action) => {
        const { categoryId, links } = action.payload;
        state.listStatus[categoryId] = 'succeeded';
        state.byCategoryId[categoryId] = links;
      })
      .addCase(fetchLinksByCategory.rejected, (state, action) => {
        const categoryId = action.meta.arg;
        state.listStatus[categoryId] = 'failed';
        state.listError[categoryId] = action.error.message ?? '링크를 불러오지 못했습니다.';
      })
      .addCase(fetchLinkById.fulfilled, (state, action) => {
        const link = action.payload;
        const bucket = state.byCategoryId[link.categoryId] ?? [];
        state.byCategoryId[link.categoryId] = upsertInCategory(bucket, link);
      })
      .addCase(createLink.pending, state => {
        state.saving = true;
      })
      .addCase(createLink.fulfilled, (state, action) => {
        state.saving = false;
        const link = action.payload;
        const bucket = state.byCategoryId[link.categoryId] ?? [];
        state.byCategoryId[link.categoryId] = upsertInCategory(bucket, link);
      })
      .addCase(createLink.rejected, state => {
        state.saving = false;
      })
      .addCase(updateLink.pending, state => {
        state.saving = true;
      })
      .addCase(updateLink.fulfilled, (state, action) => {
        state.saving = false;
        const link = action.payload;
        for (const key of Object.keys(state.byCategoryId)) {
          state.byCategoryId[key] = state.byCategoryId[key].filter(l => l.id !== link.id);
        }
        const bucket = state.byCategoryId[link.categoryId] ?? [];
        state.byCategoryId[link.categoryId] = upsertInCategory(bucket, link);
      })
      .addCase(updateLink.rejected, state => {
        state.saving = false;
      })
      .addCase(deleteLink.fulfilled, (state, action) => {
        const { id, categoryId } = action.payload;
        const bucket = state.byCategoryId[categoryId];
        if (bucket) {
          state.byCategoryId[categoryId] = bucket.filter(l => l.id !== id);
        }
      })
      .addCase(reorderLinks.pending, state => {
        state.saving = true;
      })
      .addCase(reorderLinks.fulfilled, (state, action) => {
        state.saving = false;
        const { categoryId, links } = action.payload;
        state.byCategoryId[categoryId] = links;
      })
      .addCase(reorderLinks.rejected, state => {
        state.saving = false;
      });
  },
});

export const { setLinkOrderOptimistic } = linksSlice.actions;
export default linksSlice.reducer;
