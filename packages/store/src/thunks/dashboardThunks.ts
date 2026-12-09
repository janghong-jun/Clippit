import type { Link } from '@clippit/types';
import { createAsyncThunk } from '@reduxjs/toolkit';
import type { AppThunkExtra } from '../thunkExtra';

function rejectMessage(result: { ok: false; error: { message: string } }): never {
  throw new Error(result.error.message);
}

export type DashboardStats = {
  totalLinks: number;
  linkCountsByCategory: Record<string, number>;
  recentLinks: Link[];
  thumbnailsByCategory: Record<string, string[]>;
};

export const fetchDashboardStats = createAsyncThunk<DashboardStats, void, { extra: AppThunkExtra }>(
  'dashboard/fetchStats',
  async (_, { extra }) => {
    const [countResult, countsResult, recentResult, thumbsResult] = await Promise.all([
      extra.links.countByUser(),
      extra.links.linkCountsByCategory(),
      extra.links.listRecent(24),
      extra.links.recentThumbnailsPerCategory(4),
    ]);

    if (!countResult.ok) rejectMessage(countResult);
    if (!countsResult.ok) rejectMessage(countsResult);
    if (!recentResult.ok) rejectMessage(recentResult);
    if (!thumbsResult.ok) rejectMessage(thumbsResult);

    return {
      totalLinks: countResult.data,
      linkCountsByCategory: countsResult.data,
      recentLinks: recentResult.data,
      thumbnailsByCategory: thumbsResult.data,
    };
  }
);
