'use client';

import {
  fetchCategories,
  fetchDashboardStats,
  useAppDispatch,
  useAppSelector,
} from '@clippit/store';
import { type ReactNode, useEffect } from 'react';

export function CategoriesHydrator({ children }: { children: ReactNode }) {
  const dispatch = useAppDispatch();
  const authStatus = useAppSelector(s => s.auth.status);
  const listStatus = useAppSelector(s => s.categories.listStatus);
  const dashboardStatus = useAppSelector(s => s.dashboard.status);

  useEffect(() => {
    if (authStatus !== 'authenticated') return;
    if (listStatus === 'idle') void dispatch(fetchCategories());
    if (dashboardStatus === 'idle') void dispatch(fetchDashboardStats());
  }, [authStatus, dashboardStatus, dispatch, listStatus]);

  return children;
}
