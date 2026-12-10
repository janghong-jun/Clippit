import { Button, buttonStyles } from '@clippit/ui';
import Link from 'next/link';
import type { ReactNode } from 'react';

type SubmitProps = {
  children: ReactNode;
  disabled?: boolean;
  pending?: boolean;
  pendingLabel?: string;
  /** CTA 포털용 — 연결할 form id (`<form id>`) */
  form?: string;
};

/** 폼 저장 CTA — FormLayout footer */
export function AppCtaSubmit({
  children,
  disabled,
  pending,
  pendingLabel = '저장 중…',
  form,
}: SubmitProps) {
  return (
    <Button type="submit" form={form} variant="primary" fullWidth disabled={disabled || pending}>
      {pending ? pendingLabel : children}
    </Button>
  );
}

type DangerProps = {
  children: ReactNode;
  disabled?: boolean;
  pending?: boolean;
  pendingLabel?: string;
  onClick: () => void;
};

/** 삭제 확인 CTA — ScreenLayout footer */
export function AppCtaDangerAction({
  children,
  disabled,
  pending,
  pendingLabel = '삭제 중…',
  onClick,
}: DangerProps) {
  return (
    <Button
      type="button"
      variant="danger"
      fullWidth
      disabled={disabled || pending}
      onClick={onClick}
    >
      {pending ? pendingLabel : children}
    </Button>
  );
}

type ExternalProps = {
  href: string;
  children: ReactNode;
};

/** 외부(유튜브 등) 열기 — ScreenLayout footer */
export function AppCtaExternalLink({ href, children }: ExternalProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={[
        buttonStyles.button,
        buttonStyles.secondary,
        buttonStyles.fullWidth,
        'app-cta-footer__external',
      ].join(' ')}
    >
      {children}
    </a>
  );
}

type NavProps = {
  href: string;
  children: ReactNode;
  variant?: 'primary' | 'secondary';
};

/** 앱 내 이동 CTA — ScreenLayout footer */
export function AppCtaNavLink({ href, children, variant = 'primary' }: NavProps) {
  return (
    <Link
      href={href}
      className={[
        buttonStyles.button,
        buttonStyles[variant],
        buttonStyles.fullWidth,
        'app-cta-footer__nav',
      ].join(' ')}
    >
      {children}
    </Link>
  );
}
