'use client';

import { createRepositories } from '@clippit/storage';
import { makeStore, type AppStore } from '@clippit/store';
import { useState, type ReactNode } from 'react';
import { Provider } from 'react-redux';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';

export function StoreProvider({ children }: { children: ReactNode }) {
  const [store] = useState<AppStore>(() => {
    const supabase = createSupabaseBrowserClient();
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';
    const { auth, categories, links } = createRepositories(supabase, { supabaseUrl: url, anonKey });
    return makeStore({ auth, categories, links });
  });

  return <Provider store={store}>{children}</Provider>;
}
