import { describe, expect, it } from 'vitest';
import { DEFAULT_WORKSPACE } from '@/config/defaults';
import { calcUnitEconomics } from './funnel';
import { summarizeAdsets, summarizeCpc, summarizeScenarios, summarizeSkus } from './overview';

const { skuRows, skuParams, scenarios, funnelParams, cpcRows, cpcParams, diagAdsets } =
  DEFAULT_WORKSPACE;

describe('summarizeSkus', () => {
  it('统计盈利与达标数量，并找出利润、毛利率的两端', () => {
    const summary = summarizeSkus(skuRows, skuParams);
    expect(summary).toMatchObject({ total: 5, profitable: 5, onTarget: 4 });
    expect(summary.profit.max?.name).toBe('SKU-D');
    expect(summary.profit.max?.value).toBeCloseTo(17.43, 2);
    expect(summary.profit.min?.name).toBe('SKU-B');
    expect(summary.margin.min?.value).toBeCloseTo(0.186, 3);
  });

  it('刚好保本不算盈利', () => {
    const row = { name: 'A', price: 10, costRmb: 0, shipRmb: 0, actualCpa: 10 };
    const params = { feeRate: 0, fixedFee: 0, fx: 7, targetMargin: 20 };
    expect(summarizeSkus([row], params).profitable).toBe(0);
  });
});

describe('summarizeScenarios', () => {
  it('找出最容易与最难盈利的方案', () => {
    const summary = summarizeScenarios(scenarios, funnelParams);
    expect(summary).toMatchObject({ total: 5, easy: 1 });
    expect(summary.requiredCvr.min?.name).toBe(scenarios[4]!.name);
    expect(summary.requiredCvr.max?.name).toBe(scenarios[0]!.name);
    expect(summary.beCpa.max?.value).toBeCloseTo(44.57, 2);
  });

  it('全部方案都无法盈利时没有极值，也不计入易跑赢', () => {
    const summary = summarizeScenarios([{ name: 'A', tier: '1', aov: 1, cpc: null }], funnelParams);
    expect(summary.easy).toBe(0);
    expect(summary.requiredCvr).toEqual({ min: null, max: null });
  });
});

describe('summarizeCpc', () => {
  it('最高可承受 CPC 与逐行判定一致', () => {
    const summary = summarizeCpc(cpcRows, cpcParams, funnelParams);
    // 目标 CPA 29.17 × 4%
    expect(summary.maxCpc).toBeCloseTo(1.167, 3);
    expect(summary).toMatchObject({ total: 6, affordable: 3 });
    expect([summary.cpc.min?.value, summary.cpc.max?.value]).toEqual([0.7, 1.89]);
  });

  it('目标 CPA 为负时没有可承受的 CPC', () => {
    const summary = summarizeCpc(cpcRows, { aov: 1, tier: '1' }, funnelParams);
    expect(summary.maxCpc).toBeNaN();
    expect(summary.affordable).toBe(0);
  });
});

it('summarizeAdsets 合并花费并按结论计数', () => {
  const reference = calcUnitEconomics(funnelParams, scenarios[2]!);
  const summary = summarizeAdsets(diagAdsets, reference);
  expect(summary).toMatchObject({ total: 4, clicks: 36, atc: 4 });
  expect(summary.spend).toBeCloseTo(43.04, 2);
  expect(summary.cpc).toBeCloseTo(43.04 / 36, 6);
  expect(summary.costPerAtc).toBeCloseTo(10.76, 2);
  expect(summary.count).toEqual({ good: 1, watch: 1, bad: 2 });
});
