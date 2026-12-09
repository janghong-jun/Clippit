'use client';

import { useEffect } from 'react';

const DEFAULT_MESSAGE = '저장하지 않은 내용이 있습니다. 페이지를 나가시겠습니까?';

export function useFormLeaveGuard(isDirty: boolean, message: string = DEFAULT_MESSAGE) {
  useEffect(() => {
    if (!isDirty) return;

    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = message;
    };

    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [isDirty, message]);

  useEffect(() => {
    if (!isDirty) return;

    const onPopState = () => {
      const ok = window.confirm(message);
      if (!ok) {
        history.pushState(null, '', window.location.href);
      }
    };

    history.pushState(null, '', window.location.href);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [isDirty, message]);

  const confirmLeave = () => {
    if (!isDirty) return true;
    return window.confirm(message);
  };

  return { confirmLeave };
}
