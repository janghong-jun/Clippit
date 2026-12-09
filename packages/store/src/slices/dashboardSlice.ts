import type { Link } from '@clippit/types';
import { createSlice } from '@reduxjs/toolkit';
import { fetchDashboardStats } from '../thunks/dashboardThunks';

export type DashboardState = {
  totalLinks: number;
  linkCountsByCategory: Record<string, number>;
  recentLinks: Link[];
  thumbnailsByCategory: Record<string, string[]>;
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
};

const initialState: DashboardState = {
  totalLinks: 0,
  linkCountsByCategory: {},
  recentLinks: [],
  thumbnailsByCategory: {},
  status: 'idle',
  error: null,
};

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(fetchDashboardStats.pending, state => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchDashboardStats.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.totalLinks = action.payload.totalLinks;
        state.linkCountsByCategory = action.payload.linkCountsByCategory;
        state.recentLinks = action.payload.recentLinks;
        state.thumbnailsByCategory = action.payload.thumbnailsByCategory;
      })
      .addCase(fetchDashboardStats.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message ?? '대시보드를 불러오지 못했습니다.';
      });
  },
});

export default dashboardSlice.reducer;
