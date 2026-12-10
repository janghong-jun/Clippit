'use client';

import { usePathname } from 'next/navigation';
import { type ReactNode, useEffect, useRef } from 'react';

export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const main = mainRef.current;
    if (!main) return;
    main.focus({ preventScroll: true });
  }, [pathname]);

  return (
    <main
      ref={mainRef}
      id="main-content"
      tabIndex={-1}
      className="page-transition-host"
      data-page-transition
    >
      <div key={pathname} className="page-transition">
        {children}
      </div>
    </main>
  );
}
