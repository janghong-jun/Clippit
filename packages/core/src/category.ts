export const CATEGORY_COLOR_PRESETS = [
  '#5C6BC0',
  '#26A69A',
  '#FFA726',
  '#EF5350',
  '#AB47BC',
  '#42A5F5',
  '#66BB6A',
  '#8D6E63',
] as const;

const COLOR_RE = /^#[0-9A-Fa-f]{6}$/;

export function isValidCategoryColor(color: string): boolean {
  return COLOR_RE.test(color);
}

export function normalizeCategoryName(raw: string): string {
  return raw.trim();
}

export function validateCategoryInput(input: {
  name: string;
  color: string;
}): { ok: true; name: string; color: string } | { ok: false; message: string } {
  const name = normalizeCategoryName(input.name);
  if (name.length < 1 || name.length > 50) {
    return { ok: false, message: '이름은 1~50자여야 합니다.' };
  }
  if (!isValidCategoryColor(input.color)) {
    return { ok: false, message: '색상 형식이 올바르지 않습니다.' };
  }
  return { ok: true, name, color: input.color };
}
