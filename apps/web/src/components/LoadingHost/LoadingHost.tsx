'use client';

import { LoadingOverlay } from '@clippit/ui';
import type { ReactNode } from 'react';

type Props = {
  loading: boolean;
  label?: string;
  children?: ReactNode;
  className?: string;
  /**
   * true(기본): 뷰포트(메인) 중앙 — 콘텐츠 높이와 무관.
   * false: 부모 영역 안 (저장 등 기존 UI 위 짧은 딤).
   */
  fullscreen?: boolean;
  /** fullscreen=false 일 때만, 빈 영역 최소 높이 */
  minHeight?: boolean;
};

export function LoadingHost({
  loading,
  label,
  children,
  className,
  fullscreen = true,
  minHeight = true,
}: Props) {
  if (loading && fullscreen) {
    return <LoadingOverlay fullscreen label={label} />;
  }

  return (
    <div
      className={['loading-host', !fullscreen && minHeight ? 'loading-host--sized' : '', className]
        .filter(Boolean)
        .join(' ')}
    >
      {loading ? <LoadingOverlay fullscreen={false} label={label} /> : null}
      {children}
    </div>
  );
}
