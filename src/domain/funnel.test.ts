import { expect, it } from 'vitest';
import { DEFAULT_WORKSPACE } from '@/config/defaults';
import type { FunnelParams } from '@/types/workspace';
import baseline from './__fixtures__/reference-results.json';
import { calcUnitEconomics, cpcToCpm, cpmToCpc, deriveFunnel } from './funnel';
import { calcBidLadder } from './sku';

it('CPC 与 CPM 可以互相换算，结果符合指标说明中的示例', () => {
  const funnel = deriveFunnel({
    ...DEFAULT_WORKSPACE.funnelParams,
    baseCpc: 1.23,
    baseCtr: 8.43,
    baseFreq: 1.23,
  });
  expect(funnel.baseReachCost).toBeCloseTo(103.69, 2);
  expect(funnel.baseCpm).toBeCloseTo(84.3, 2);
  expect(cpmToCpc(cpcToCpm(1.23, funnel), funnel)).toBeCloseTo(1.23, 10);
});

it('从广告展示正推到净利，恰好达到所需转化率时等于目标净利', () => {
  let checked = 0;
  for (const { input } of baseline) {
    const params: FunnelParams = input.funnelParams;
    const { ctr, freq } = deriveFunnel(params);
    for (const row of input.quickRows) {
      const m = calcUnitEconomics(params, { ...row, tier: row.tier === '2' ? '2' : '1' });
      if (m.targetCpa <= 0) continue;
      checked += 1;

      const impressions = 100_000;
      const spend = (m.cpm / 1000) * impressions;
      const clicks = (impressions / freq) * ctr;
      const orders = clicks * m.profitReqCvr;
      const checkouts = orders / (params.icToPur / 100);
      const carts = checkouts / (params.atcToIc / 100);

      expect(spend / clicks).toBeCloseTo(m.cpc, 8);
      expect(clicks / orders).toBeCloseTo(m.profitClicks, 6);
      expect(spend / carts).toBeCloseTo(m.profitAtcMax, 8);
      expect(spend / checkouts).toBeCloseTo(m.profitIcMax, 8);
      expect((orders * m.beCpa - spend) / orders).toBeCloseTo(m.targetProfit, 8);
    }
  }
  expect(checked).toBeGreaterThan(30);
});

it('按保本 CPA 的倍数生成出价阶梯', () => {
  const { costCap, bidCap } = calcBidLadder(20);
  expect(costCap.map((tier) => tier.bid)).toEqual([19, 24, 28]);
  expect(bidCap.map((tier) => tier.bid)).toEqual([23, 29, 35, 47]);
});
