'use client';

import { createContext, type ReactNode, useCallback, useContext, useEffect, useState } from 'react';

export type ThemeMode = 'light' | 'dark' | 'system';

const STORAGE_KEY = 'clippit-theme';

function resolveTheme(mode: ThemeMode): 'light' | 'dark' {
  if (mode === 'system' && typeof window !== 'undefined') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return mode === 'dark' ? 'dark' : 'light';
}

type ThemeContextValue = {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
  ready: boolean;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>('system');
  const [ready, setReady] = useState(false);

  const apply = useCallback((next: ThemeMode) => {
    document.documentElement.dataset.theme = resolveTheme(next);
  }, []);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY) as ThemeMode | null;
    const initial =
      stored === 'light' || stored === 'dark' || stored === 'system' ? stored : 'system';
    apply(initial);
    queueMicrotask(() => {
      setMode(initial);
      setReady(true);
    });

    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => {
      const current = localStorage.getItem(STORAGE_KEY) as ThemeMode | null;
      if (current === 'system' || !current) apply('system');
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [apply]);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(STORAGE_KEY, mode);
    apply(mode);
  }, [apply, mode, ready]);

  return <ThemeContext.Provider value={{ mode, setMode, ready }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme은 ThemeProvider 안에서 사용하세요.');
  return ctx;
}
