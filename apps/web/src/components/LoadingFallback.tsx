'use client';

import { LoadingOverlay } from '@clippit/ui';

export function LoadingFallback({ label = '불러오는 중' }: { label?: string }) {
  return <LoadingOverlay fullscreen label={label} />;
}
