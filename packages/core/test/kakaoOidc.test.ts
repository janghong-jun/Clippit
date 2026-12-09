import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import {
  buildKakaoAuthorizeUrl,
  kakaoOidcAuthorizeNonce,
  validateKakaoIdTokenClaims,
} from '../src/kakaoOidc';

function fakeIdToken(payload: Record<string, unknown>): string {
  const header = Buffer.from(JSON.stringify({ alg: 'none', typ: 'JWT' })).toString('base64url');
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  return `${header}.${body}.sig`;
}

describe('kakaoOidcAuthorizeNonce', () => {
  it('matches SHA-256 hex used in id_token', () => {
    const plain = 'plain-nonce-value';
    const hash = createHash('sha256').update(plain).digest('hex');
    expect(kakaoOidcAuthorizeNonce(plain)).toBe(hash);
  });
});

describe('buildKakaoAuthorizeUrl', () => {
  it('includes openid scopes only', () => {
    const url = new URL(
      buildKakaoAuthorizeUrl({
        clientId: 'cid',
        redirectUri: 'http://localhost:3000/auth/kakao/callback',
        state: 's',
        nonce: 'n',
      })
    );
    expect(url.searchParams.get('scope')).toBe('openid profile_nickname profile_image');
    expect(url.searchParams.get('scope')).not.toContain('account_email');
  });
});

describe('validateKakaoIdTokenClaims', () => {
  it('rejects wrong audience', () => {
    const token = fakeIdToken({ aud: 'other', sub: '1' });
    const result = validateKakaoIdTokenClaims(token, { clientId: 'cid', nonce: 'n' });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.reason).toBe('audience');
  });

  it('accepts matching audience and nonce hash', () => {
    const nonce = 'random-nonce';
    const hash = createHash('sha256').update(nonce).digest('hex');
    const token = fakeIdToken({ aud: 'cid', sub: '1', nonce: hash });
    expect(validateKakaoIdTokenClaims(token, { clientId: 'cid', nonce }).ok).toBe(true);
  });

  it('rejects nonce mismatch', () => {
    const token = fakeIdToken({ aud: 'cid', sub: '1', nonce: 'wrong' });
    const result = validateKakaoIdTokenClaims(token, { clientId: 'cid', nonce: 'nonce' });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.reason).toBe('nonce');
  });
});
