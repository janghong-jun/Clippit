'use client';

import { useAppSelector } from '@clippit/store';
import { Button } from '@clippit/ui';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTheme, type ThemeMode } from '@/providers/ThemeProvider';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { IconLogOut } from '@/components/icons/Icons';
import { PageFrame } from '@/components/PageFrame/PageFrame';
import { PageHeader } from '@/components/PageHeader/PageHeader';

const THEME_OPTIONS: { value: ThemeMode; label: string }[] = [
  { value: 'light', label: '라이트' },
  { value: 'dark', label: '다크' },
  { value: 'system', label: '시스템' },
];

export function SettingsView() {
  const router = useRouter();
  const { mode, setMode } = useTheme();
  const displayName = useAppSelector(s => s.auth.displayName);
  const avatarUrl = useAppSelector(s => s.auth.avatarUrl);

  const onSignOut = async () => {
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    router.replace('/login');
  };

  return (
    <PageFrame className="page">
      <PageHeader variant="library" title="설정" />

      <section className="settings__section">
        <h2 className="settings__section-title">프로필</h2>
        <div className="settings__profile">
          {avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="settings__avatar" src={avatarUrl} alt="" />
          ) : (
            <span className="settings__avatar-placeholder" aria-hidden>
              {displayName?.[0] ?? '?'}
            </span>
          )}
          <div>
            <p className="settings__profile-name">{displayName ?? '사용자'}</p>
          </div>
        </div>
      </section>

      <section className="settings__section">
        <h2 className="settings__section-title">테마</h2>
        <div className="settings__segment" role="group" aria-label="테마 선택">
          {THEME_OPTIONS.map(opt => (
            <button
              key={opt.value}
              type="button"
              className={[
                'settings__segment-btn',
                mode === opt.value ? 'settings__segment-btn--active' : '',
              ].join(' ')}
              onClick={() => setMode(opt.value)}
              aria-pressed={mode === opt.value}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </section>

      <section className="settings__section">
        <h2 className="settings__section-title">계정</h2>
        <Button type="button" variant="secondary" fullWidth onClick={() => void onSignOut()}>
          <IconLogOut width={20} height={20} aria-hidden />
          로그아웃
        </Button>
        <Link href="/settings/delete" className="settings__danger-link">
          회원 탈퇴
        </Link>
        <p className="settings__hint">
          탈퇴 시 모든 컬렉션·영상 데이터가 삭제됩니다. 되돌릴 수 없습니다.
        </p>
      </section>
    </PageFrame>
  );
}
