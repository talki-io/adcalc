import { describe, expect, it } from 'vitest';
import { formatBid, formatPercent, formatRoas, formatUsd } from './format';
import { parseNumber } from './number';
import { getPageCount, getPageItems } from './pagination';

describe('parseNumber', () => {
  it.each([
    ['12.5', {}, 12.5],
    ['', {}, 0],
    ['abc', { fallback: 6.7 }, 6.7],
    ['0', { fallback: 6.7, min: 0.01 }, 6.7],
    ['-3', { fallback: 50, min: 1 }, 1],
    ['-3', {}, -3],
  ])('%j %j → %d', (raw, options, expected) => {
    expect(parseNumber(raw, options)).toBe(expected);
  });
});

describe('格式化', () => {
  it('无意义的结果显示为空，不出现 NaN', () => {
    expect([formatUsd(NaN), formatPercent(NaN), formatRoas(0), formatBid(Infinity)]).toEqual([
      '—',
      '—',
      '—',
      '—',
    ]);
  });
  it('负数金额的负号写在货币符号前', () => {
    expect(formatUsd(-24.153)).toBe('-$24.15');
  });
  it('正好保本时的浮点误差不显示成负零', () => {
    expect(formatUsd(-1e-15)).toBe('$0.00');
  });
  it('出价四舍五入到 $0.10', () => {
    expect(formatBid(12.34)).toBe('$12.30');
    expect(formatBid(12.36)).toBe('$12.40');
  });
});

describe('分页', () => {
  it.each([
    [0, 1],
    [6, 1],
    [7, 2],
    [12, 2],
  ])('%d 行、每页 6 行 → %d 页', (total, expected) => {
    expect(getPageCount(total, 6)).toBe(expected);
  });

  it.each([
    [1, 3, [1, 2, 3]],
    [1, 12, [1, 2, 3, 4, 5, 'gap', 12]],
    [6, 12, [1, 'gap', 5, 6, 7, 'gap', 12]],
    [12, 12, [1, 'gap', 8, 9, 10, 11, 12]],
  ])('第 %d 页、共 %d 页 → %j', (page, pageCount, expected) => {
    expect(getPageItems(page, pageCount)).toEqual(expected);
  });
});
