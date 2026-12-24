/** 解析用户输入；空值、0 与非法输入都落到 fallback，再按 min 兜底 */
export function parseNumber(
  raw: string | number,
  { fallback = 0, min }: { fallback?: number; min?: number } = {},
): number {
  const value = Number.parseFloat(String(raw)) || fallback;
  return min === undefined ? value : Math.max(min, value);
}
