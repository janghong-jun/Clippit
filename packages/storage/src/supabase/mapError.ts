import type { PostgrestError } from '@supabase/supabase-js';
import type { RepositoryError } from '../repositories/types';

export function mapPostgrestError(error: PostgrestError): RepositoryError {
  if (error.code === 'PGRST116') {
    return { code: 'NOT_FOUND', message: '요청한 항목을 찾을 수 없습니다.' };
  }
  if (error.code === '23505') {
    return { code: 'CONFLICT', message: '이미 존재하는 항목입니다.' };
  }
  if (error.code === '42501' || error.message.includes('not authenticated')) {
    return { code: 'UNAUTHORIZED', message: '로그인이 필요합니다.' };
  }
  if (error.code === '23514' || error.code === '22P02') {
    return { code: 'VALIDATION', message: '입력값이 올바르지 않습니다.' };
  }
  return { code: 'UNKNOWN', message: error.message || '알 수 없는 오류가 발생했습니다.' };
}

export function mapUnknownError(err: unknown): RepositoryError {
  if (err && typeof err === 'object' && 'code' in err && 'message' in err) {
    return mapPostgrestError(err as PostgrestError);
  }
  return {
    code: 'NETWORK',
    message: err instanceof Error ? err.message : '네트워크 오류가 발생했습니다.',
  };
}
