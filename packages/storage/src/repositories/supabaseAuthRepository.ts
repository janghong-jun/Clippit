import type { SupabaseClient } from '@supabase/supabase-js';
import type { AppSession, AuthRepository, RepositoryResult } from './types';

function unauthorized(message = '로그인이 필요합니다.'): RepositoryResult<never> {
  return { ok: false, error: { code: 'UNAUTHORIZED', message } };
}

function mapDeleteAccountError(status: number, body: { error?: string }): RepositoryResult<never> {
  if (status === 401) {
    return unauthorized('로그인이 만료되었습니다. 다시 로그인한 뒤 시도해 주세요.');
  }
  if (body.error === 'server_misconfigured') {
    return {
      ok: false,
      error: {
        code: 'UNKNOWN',
        message: '탈퇴 서비스가 설정되지 않았습니다. 잠시 후 다시 시도해 주세요.',
      },
    };
  }
  return {
    ok: false,
    error: {
      code: 'UNKNOWN',
      message: '탈퇴에 실패했습니다. 잠시 후 다시 시도해 주세요.',
    },
  };
}

function mapUserToSession(user: {
  id: string;
  user_metadata?: Record<string, unknown>;
}): AppSession {
  const meta = user.user_metadata;
  const displayName =
    (typeof meta?.nickname === 'string' && meta.nickname) ||
    (typeof meta?.name === 'string' && meta.name) ||
    (typeof meta?.full_name === 'string' && meta.full_name) ||
    null;
  const avatarUrl =
    (typeof meta?.avatar_url === 'string' && meta.avatar_url) ||
    (typeof meta?.picture === 'string' && meta.picture) ||
    null;
  return { userId: user.id, displayName, avatarUrl };
}

export function createSupabaseAuthRepository(
  client: SupabaseClient,
  config: { supabaseUrl: string; anonKey: string }
): AuthRepository {
  const { supabaseUrl, anonKey } = config;

  return {
    async getSession() {
      const { data, error } = await client.auth.getSession();
      if (error) {
        return {
          ok: false,
          error: { code: 'UNKNOWN', message: error.message },
        };
      }
      const user = data.session?.user;
      if (!user) {
        return { ok: true, data: null };
      }
      return { ok: true, data: mapUserToSession(user) };
    },

    async signInWithKakao() {
      return {
        ok: false,
        error: {
          code: 'UNKNOWN',
          message: '카카오 로그인은 /api/auth/kakao 경로를 사용합니다.',
        },
      };
    },

    async signOut() {
      const { error } = await client.auth.signOut();
      if (error) {
        return { ok: false, error: { code: 'UNKNOWN', message: error.message } };
      }
      return { ok: true, data: undefined };
    },

    async deleteAccount() {
      const { data: sessionData, error: sessionError } = await client.auth.getSession();
      if (sessionError || !sessionData.session) {
        return unauthorized();
      }

      const accessToken = sessionData.session.access_token;
      if (!supabaseUrl || !anonKey) {
        return {
          ok: false,
          error: { code: 'UNKNOWN', message: 'Supabase 설정이 올바르지 않습니다.' },
        };
      }

      let response: Response;
      try {
        response = await fetch(`${supabaseUrl.replace(/\/$/, '')}/functions/v1/delete-account`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            apikey: anonKey,
            'Content-Type': 'application/json',
          },
        });
      } catch {
        return {
          ok: false,
          error: { code: 'NETWORK', message: '네트워크 오류로 탈퇴에 실패했습니다.' },
        };
      }

      if (!response.ok) {
        const body = (await response.json().catch(() => ({}))) as { error?: string };
        return mapDeleteAccountError(response.status, body);
      }

      await client.auth.signOut();
      return { ok: true, data: undefined };
    },

    onAuthStateChange(callback) {
      const { data } = client.auth.onAuthStateChange((_event, session) => {
        const user = session?.user;
        callback(user ? mapUserToSession(user) : null);
      });
      return () => data.subscription.unsubscribe();
    },
  };
}
