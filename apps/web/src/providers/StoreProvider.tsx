'use client';

import { createRepositories } from '@clippit/storage';
import { makeStore, type AppStore } from '@clippit/store';
import { useState, type ReactNode } from 'react';
import { Provider } from 'react-redux';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';

export function StoreProvider({ children }: { children: ReactNode }) {
  const [store] = useState<AppStore>(() => {
    const supabase = createSupabaseBrowserClient();
    const { categories, links } = createRepositories(supabase);
    return makeStore({ categories, links });
  });

  return <Provider store={store}>{children}</Provider>;
}
