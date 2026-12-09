'use client';

import { setAuthLoading, setSession, useAppDispatch } from '@clippit/store';
import { type ReactNode, useEffect } from 'react';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';

function mapUserMetadata(meta: Record<string, unknown> | undefined) {
  const displayName =
    (typeof meta?.nickname === 'string' && meta.nickname) ||
    (typeof meta?.name === 'string' && meta.name) ||
    (typeof meta?.full_name === 'string' && meta.full_name) ||
    null;
  const avatarUrl =
    (typeof meta?.avatar_url === 'string' && meta.avatar_url) ||
    (typeof meta?.picture === 'string' && meta.picture) ||
    null;
  return { displayName, avatarUrl };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const dispatch = useAppDispatch();

  useEffect(() => {
    let supabase;
    try {
      supabase = createSupabaseBrowserClient();
    } catch {
      dispatch(setSession(null));
      return;
    }
    dispatch(setAuthLoading());

    supabase.auth.getSession().then(({ data }) => {
      const user = data.session?.user;
      if (!user) {
        dispatch(setSession(null));
        return;
      }
      const { displayName, avatarUrl } = mapUserMetadata(user.user_metadata);
      dispatch(
        setSession({
          userId: user.id,
          displayName,
          avatarUrl,
        })
      );
    });

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
      const user = session?.user;
      if (!user) {
        dispatch(setSession(null));
        return;
      }
      const { displayName, avatarUrl } = mapUserMetadata(user.user_metadata);
      dispatch(
        setSession({
          userId: user.id,
          displayName,
          avatarUrl,
        })
      );
    });

    return () => subscription.subscription.unsubscribe();
  }, [dispatch]);

  return children;
}
