export const CATEGORY_COLOR_OPTIONS = [
  { hex: '#5C6BC0', label: '남보라' },
  { hex: '#26A69A', label: '청록' },
  { hex: '#FFA726', label: '주황' },
  { hex: '#EF5350', label: '산호' },
  { hex: '#AB47BC', label: '보라' },
  { hex: '#42A5F5', label: '하늘' },
  { hex: '#66BB6A', label: '초록' },
  { hex: '#8D6E63', label: '브라운' },
  { hex: '#EC407A', label: '핑크' },
  { hex: '#7E57C2', label: '자주' },
  { hex: '#29B6F6', label: '파랑' },
  { hex: '#9CCC65', label: '연두' },
] as const;

export const CATEGORY_COLOR_PRESETS = CATEGORY_COLOR_OPTIONS.map(o => o.hex);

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
  if (name.length < 1 || name.length > 20) {
    return { ok: false, message: '이름은 1~20자여야 합니다.' };
  }
  if (!isValidCategoryColor(input.color)) {
    return { ok: false, message: '색상 형식이 올바르지 않습니다.' };
  }
  return { ok: true, name, color: input.color };
}
