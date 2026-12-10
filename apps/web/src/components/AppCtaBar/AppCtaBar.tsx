import type { ReactNode } from 'react';

/** fixed: 화면 하단 고정 · responsive: 모바일 고정·데스크톱 정적 · inline: 패널 내부 CTA */
export type AppCtaBarPlacement = 'fixed' | 'responsive' | 'inline';

type Props = {
  children: ReactNode;
  placement?: AppCtaBarPlacement;
};

export function AppCtaBar({ children, placement = 'fixed' }: Props) {
  return (
    <div className={`app-cta-bar app-cta-bar--${placement}`}>
      <div className="app-cta-bar__inner">{children}</div>
    </div>
  );
}
