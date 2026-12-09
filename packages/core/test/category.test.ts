import { describe, expect, it } from 'vitest';
import { validateCategoryInput } from '../src/category';

describe('validateCategoryInput', () => {
  it('trims name', () => {
    const result = validateCategoryInput({ name: '  음악  ', color: '#5C6BC0' });
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.name).toBe('음악');
  });

  it('rejects invalid color', () => {
    const result = validateCategoryInput({ name: 'a', color: 'red' });
    expect(result.ok).toBe(false);
  });
});
