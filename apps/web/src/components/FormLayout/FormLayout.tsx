'use client';

import type { FormEventHandler, ReactNode } from 'react';
import { ScreenLayout, type ScreenLayoutProps } from '@/components/ScreenLayout/ScreenLayout';

type FormLayoutProps = Omit<ScreenLayoutProps, 'footer' | 'onSubmit'> & {
  footer: ReactNode;
  onSubmit: FormEventHandler<HTMLFormElement>;
};

export function FormLayout(props: FormLayoutProps) {
  const { loadingLabel = '저장 중', ...rest } = props;
  return <ScreenLayout {...rest} loadingLabel={loadingLabel} />;
}
