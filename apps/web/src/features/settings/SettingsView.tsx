'use client';

import { useAppSelector } from '@clippit/store';
import { IconButton } from '@clippit/ui';
import { useRouter } from 'next/navigation';
import { useTheme, type ThemeMode } from '@/providers/ThemeProvider';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { IconLogOut } from '@/components/icons/Icons';
import { ScreenHeader } from '@/components/ScreenHeader/ScreenHeader';
import page from '@/styles/page.module.scss';
import styles from './settings.module.scss';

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
    <main id="main-content" className={page.page}>
      <ScreenHeader title="설정" />

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>프로필</h2>
        <div className={styles.profile}>
          {avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img className={styles.avatar} src={avatarUrl} alt="" />
          ) : (
            <span className={styles.avatarPlaceholder} aria-hidden>
              {displayName?.[0] ?? '?'}
            </span>
          )}
          <div>
            <p className={styles.profileName}>{displayName ?? '사용자'}</p>
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>테마</h2>
        <div className={styles.segment} role="group" aria-label="테마 선택">
          {THEME_OPTIONS.map(opt => (
            <button
              key={opt.value}
              type="button"
              className={[
                styles.segmentBtn,
                mode === opt.value ? styles.segmentBtnActive : '',
              ].join(' ')}
              onClick={() => setMode(opt.value)}
              aria-pressed={mode === opt.value}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>계정</h2>
        <IconButton label="로그아웃" onClick={() => void onSignOut()}>
          <IconLogOut width={22} height={22} />
        </IconButton>
        <p className={styles.hint}>
          탈퇴 시 카카오 계정과 모든 카테고리·스크랩 데이터가 삭제됩니다. 탈퇴 기능은 준비 중입니다.
        </p>
      </section>
    </main>
  );
}
