'use client';

import { LoadingOverlay } from '@clippit/ui';
import {
  cloneElement,
  isValidElement,
  useId,
  useLayoutEffect,
  useState,
  type FormEventHandler,
  type ReactElement,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { AppCtaBar } from '@/components/AppCtaBar/AppCtaBar';
import { AppCtaSubmit } from '@/components/AppCtaFooter/AppCtaFooter';
import { APP_FIXED_CTA_PORTAL_ID } from '@/components/app-cta-portal';
import { PageHeader } from '@/components/PageHeader/PageHeader';

export type ScreenLayoutProps = {
  title: ReactNode;
  leading?: ReactNode;
  headerActions?: ReactNode;
  eyebrow?: ReactNode;
  subtitle?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  loading?: boolean;
  loadingLabel?: string;
  onSubmit?: FormEventHandler<HTMLFormElement>;
};

export function ScreenLayout({
  title,
  leading,
  headerActions,
  eyebrow,
  subtitle,
  footer,
  children,
  loading = false,
  loadingLabel = '불러오는 중',
  onSubmit,
}: ScreenLayoutProps) {
  const [ctaPortal, setCtaPortal] = useState<HTMLElement | null>(null);
  const formId = useId();

  useLayoutEffect(() => {
    setCtaPortal(document.getElementById(APP_FIXED_CTA_PORTAL_ID));
  }, []);

  const frameClass = 'screen-layout__frame';
  const submitFormId = onSubmit ? formId : undefined;

  const footerForPortal =
    footer && submitFormId && isValidElement(footer) && footer.type === AppCtaSubmit
      ? cloneElement(footer as ReactElement<{ form?: string }>, { form: submitFormId })
      : footer;

  const ctaBar = footerForPortal ? (
    <AppCtaBar placement="fixed">{footerForPortal}</AppCtaBar>
  ) : null;

  const content = (
    <>
      <PageHeader
        variant="toolbar"
        title={title}
        leading={leading}
        actions={headerActions}
        eyebrow={eyebrow}
        subtitle={subtitle}
      />
      <div className="screen-layout__body">
        <div className="screen-layout__body-inner">{children}</div>
      </div>
    </>
  );

  return (
    <div className="screen-layout">
      {loading ? <LoadingOverlay fullscreen label={loadingLabel} /> : null}
      {ctaBar && ctaPortal ? createPortal(ctaBar, ctaPortal) : null}
      {onSubmit ? (
        <form id={submitFormId} className={frameClass} onSubmit={onSubmit} noValidate>
          {content}
        </form>
      ) : (
        <div className={frameClass}>{content}</div>
      )}
    </div>
  );
}
