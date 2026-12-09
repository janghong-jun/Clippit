/** hex(#rrggbb) 배경에 대해 WCAG 대비를 맞춘 전경색 */
export function contrastTextOnHex(hex: string): '#0f1419' | '#ffffff' {
  const normalized = hex.replace('#', '');
  if (normalized.length !== 6) return '#0f1419';
  const r = Number.parseInt(normalized.slice(0, 2), 16);
  const g = Number.parseInt(normalized.slice(2, 4), 16);
  const b = Number.parseInt(normalized.slice(4, 6), 16);
  const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  return luminance > 0.62 ? '#0f1419' : '#ffffff';
}
