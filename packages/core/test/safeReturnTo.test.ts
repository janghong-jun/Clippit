import { describe, expect, it } from 'vitest';
import { safeReturnTo } from '../src/safeReturnTo';

describe('safeReturnTo', () => {
  it('allows internal paths', () => {
    expect(safeReturnTo('/settings')).toBe('/settings');
    expect(safeReturnTo('/category/abc')).toBe('/category/abc');
  });

  it('rejects external and scheme URLs', () => {
    expect(safeReturnTo('//evil.com')).toBe('/');
    expect(safeReturnTo('https://evil.com')).toBe('/');
    expect(safeReturnTo('/\\evil')).toBe('/');
  });

  it('rejects empty', () => {
    expect(safeReturnTo(null)).toBe('/');
    expect(safeReturnTo('')).toBe('/');
  });
});
