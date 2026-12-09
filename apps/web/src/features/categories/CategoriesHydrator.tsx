'use client';

import { fetchCategories, useAppDispatch, useAppSelector } from '@clippit/store';
import { type ReactNode, useEffect } from 'react';

export function CategoriesHydrator({ children }: { children: ReactNode }) {
  const dispatch = useAppDispatch();
  const authStatus = useAppSelector(s => s.auth.status);
  const listStatus = useAppSelector(s => s.categories.listStatus);

  useEffect(() => {
    if (authStatus !== 'authenticated') return;
    if (listStatus !== 'idle') return;
    void dispatch(fetchCategories());
  }, [authStatus, dispatch, listStatus]);

  return children;
}
