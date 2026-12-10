'use client';

import { deleteAccount, useAppDispatch } from '@clippit/store';
import { Input } from '@clippit/ui';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { AppCtaDangerAction } from '@/components/AppCtaFooter/AppCtaFooter';
import { AppIconLink } from '@/components/AppIconLink/AppIconLink';
import { ConfirmDeletePanel } from '@/components/ConfirmDeletePanel/ConfirmDeletePanel';
import { IconBack } from '@/components/icons/Icons';
import { ScreenLayout } from '@/components/ScreenLayout/ScreenLayout';

const CONFIRM_PHRASE = '탈퇴합니다';

export function SettingsDeleteView() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const [confirmText, setConfirmText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const canSubmit = confirmText.trim() === CONFIRM_PHRASE && !pending;

  const onDelete = async () => {
    if (!canSubmit) return;
    setPending(true);
    setError(null);
    try {
      await dispatch(deleteAccount()).unwrap();
      router.replace('/login');
    } catch (err) {
      setError(err instanceof Error ? err.message : '탈퇴에 실패했습니다.');
      setPending(false);
    }
  };

  return (
    <ScreenLayout
      title="회원 탈퇴"
      leading={
        <AppIconLink href="/settings" label="설정으로">
          <IconBack width={22} height={22} />
        </AppIconLink>
      }
      loading={pending}
      loadingLabel="탈퇴 처리 중"
      footer={
        <AppCtaDangerAction disabled={!canSubmit} pending={pending} onClick={() => void onDelete()}>
          탈퇴
        </AppCtaDangerAction>
      }
    >
      <ConfirmDeletePanel
        itemTitle="Clippit 계정"
        lead={
          <>
            계정을 삭제하면 <strong>모든 컬렉션·영상</strong> 데이터가 함께 지워지며 되돌릴 수
            없습니다. 카카오 로그인 연결은 Supabase Auth 계정 삭제로 해제됩니다(별도 카카오 unlink
            API 호출은 하지 않습니다).
          </>
        }
        error={
          error ? (
            <p className="settings__error" role="alert">
              {error}
            </p>
          ) : null
        }
      />
      <div className="settings-delete__confirm">
        <Input
          name="confirm"
          label={`확인을 위해 아래 문구를 입력하세요: ${CONFIRM_PHRASE}`}
          value={confirmText}
          onChange={e => setConfirmText(e.target.value)}
          autoComplete="off"
          disabled={pending}
        />
      </div>
    </ScreenLayout>
  );
}
