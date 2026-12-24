const EMPTY = '—';

export const formatUsd = (n: number): string => {
  if (!Number.isFinite(n)) return EMPTY;
  const amount = Math.abs(n).toFixed(2);
  // 四舍五入后为 0 时不带负号，避免出现 -$0.00
  return `${n < 0 && Number(amount) > 0 ? '-' : ''}$${amount}`;
};

/** 出价建议精确到 $0.10 */
export const formatBid = (n: number): string => formatUsd(Math.round(n * 10) / 10);

export const formatPercent = (ratio: number): string =>
  Number.isFinite(ratio) ? `${(ratio * 100).toFixed(1)}%` : EMPTY;

/** 阈值类的百分比，不补零：0.03 → 3% */
export const formatThreshold = (ratio: number): string => `${Number((ratio * 100).toFixed(2))}%`;

export const formatNumber = (n: number, digits = 1): string =>
  Number.isFinite(n) ? n.toFixed(digits) : EMPTY;

/** ROAS 不大于 0 时没有意义（例如保本 CPA 已为负），显示为空 */
export const formatRoas = (n: number): string =>
  Number.isFinite(n) && n > 0 ? `${n.toFixed(2)}x` : EMPTY;
