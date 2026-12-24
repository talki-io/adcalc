import { BID_CAP_TIERS, COST_CAP_TIERS } from '@/config/thresholds';
import type { SkuParams, SkuRow, Tone } from '@/types/workspace';

export interface SkuMetrics {
  costUsd: number;
  shipUsd: number;
  spFee: number;
  /** 广告保本 CPA (Break-even CPA) */
  becpa: number;
  /** 保本 CPA 不为正时记 0 */
  beRoas: number;
  profit: number;
  margin: number;
  /** 实际 CPA 不为正时记 0 */
  roas: number;
  targetCpa: number;
}

export function calcSkuMetrics(row: SkuRow, params: SkuParams): SkuMetrics {
  const { feeRate, fixedFee, fx, targetMargin } = params;
  const costUsd = row.costRmb / fx;
  const shipUsd = row.shipRmb / fx;
  const spFee = row.price * (feeRate / 100) + fixedFee;
  const becpa = row.price - costUsd - shipUsd - spFee;
  const profit = becpa - row.actualCpa;
  return {
    costUsd,
    shipUsd,
    spFee,
    becpa,
    beRoas: becpa > 0 ? row.price / becpa : 0,
    profit,
    margin: row.price > 0 ? profit / row.price : 0,
    roas: row.actualCpa > 0 ? row.price / row.actualCpa : 0,
    targetCpa: becpa - row.price * (targetMargin / 100),
  };
}

/** 实际 CPA 达到目标为绿，未超过保本线为黄，超过即亏损为红 */
export function getCpaTone(
  actualCpa: number,
  { targetCpa, becpa }: Pick<SkuMetrics, 'targetCpa' | 'becpa'>,
): Tone {
  if (actualCpa <= targetCpa) return 'good';
  return actualCpa <= becpa ? 'watch' : 'bad';
}

/** 以保本 CPA 为基准，按各档倍数生成 Meta 出价建议 */
export function calcBidLadder(becpa: number) {
  return {
    costCap: COST_CAP_TIERS.map((tier) => ({ ...tier, bid: becpa * tier.multiplier })),
    bidCap: BID_CAP_TIERS.map((tier) => ({ ...tier, bid: becpa * tier.multiplier })),
  };
}
