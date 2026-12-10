import type { ReactNode } from 'react';

type Props = {
  children: ReactNode;
  className?: string;
};

/** 페이지 콘텐츠 래퍼. 문서 `main`은 `PageTransition` 한 곳만 사용합니다. */
export function PageFrame({ children, className }: Props) {
  return <div className={['page-frame', className].filter(Boolean).join(' ')}>{children}</div>;
}
