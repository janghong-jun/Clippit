'use client';

import { usePathname } from 'next/navigation';
import { type ReactNode, useEffect, useRef } from 'react';
import styles from './PageTransition.module.scss';

export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const heading = mainRef.current?.querySelector('h1');
    if (heading instanceof HTMLElement) {
      heading.focus();
    }
  }, [pathname]);

  return (
    <main
      ref={mainRef}
      id="main-content"
      key={pathname}
      className={styles.main}
      data-page-transition
    >
      {children}
    </main>
  );
}
