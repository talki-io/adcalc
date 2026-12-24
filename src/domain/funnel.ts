import { CVR_BANDS } from '@/config/thresholds';
import type { CostTier, FunnelParams, Tone } from '@/types/workspace';

export interface FunnelDerived {
  cost1Usd: number;
  cost2Usd: number;
  /** 每出 1 单需要的加购次数 */
  atcPerOrder: number;
  /** 每出 1 单需要的结账次数 */
  icPerOrder: number;
  ctr: number;
  freq: number;
  /** 每千次覆盖费用 */
  baseReachCost: number;
  baseCpm: number;
}

export interface UnitEconomics {
  hardCost: number;
  payFee: number;
  beCpa: number;
  beRoas: number;
  beCvr: number;
  beAtcMax: number;
  beIcMax: number;
  targetProfit: number;
  targetCpa: number;
  targetRoas: number;
  profitClicks: number;
  profitReqCvr: number;
  profitReqAtcRate: number;
  profitAtcMax: number;
  profitReqIcRate: number;
  profitIcMax: number;
  cpc: number;
  cpm: number;
  atcPerOrder: number;
  icPerOrder: number;
}

export function deriveFunnel(p: FunnelParams): FunnelDerived {
  const fx = Math.max(0.01, p.fx);
  const atcToIc = Math.max(0.01, p.atcToIc / 100);
  const icToPur = Math.max(0.01, p.icToPur / 100);
  const ctr = Math.max(0.0001, (p.baseCtr || 3) / 100);
  const freq = Math.max(0.01, p.baseFreq || 1);
  const baseReachCost = p.baseCpc * ctr * 1000;
  return {
    cost1Usd: (p.cost1Rmb + p.ship1Rmb) / fx,
    cost2Usd: (p.cost2Rmb + p.ship2Rmb) / fx,
    atcPerOrder: 1 / (atcToIc * icToPur),
    icPerOrder: 1 / icToPur,
    ctr,
    freq,
    baseReachCost,
    baseCpm: baseReachCost / freq,
  };
}

/** CPM = CPC × CTR × 1000 ÷ 频次 */
export const cpcToCpm = (cpc: number, { ctr, freq }: Pick<FunnelDerived, 'ctr' | 'freq'>): number =>
  (cpc * ctr * 1000) / freq;

/** CPC = CPM × 频次 ÷ (1000 × CTR) */
export const cpmToCpc = (cpm: number, { ctr, freq }: Pick<FunnelDerived, 'ctr' | 'freq'>): number =>
  (cpm * freq) / (1000 * ctr);

/** CPC 不为正时视为未填写，回落到基准 CPC */
export function calcUnitEconomics(
  params: FunnelParams,
  input: { aov: number; tier: CostTier; cpc?: number | null },
): UnitEconomics {
  const { aov, tier } = input;
  const d = deriveFunnel(params);
  const hardCost = tier === '2' ? d.cost2Usd : d.cost1Usd;
  const payFee = aov * (params.payFeeRate / 100);
  const beCpa = aov - hardCost - payFee;
  const targetProfit = aov * (params.targetMargin / 100);
  const targetCpa = beCpa - targetProfit;
  const cpc = input.cpc && input.cpc > 0 ? input.cpc : params.baseCpc;
  const profitReqCvr = targetCpa > 0 ? cpc / targetCpa : NaN;

  return {
    hardCost,
    payFee,
    beCpa,
    beRoas: beCpa > 0 ? aov / beCpa : NaN,
    beCvr: beCpa > 0 ? cpc / beCpa : NaN,
    beAtcMax: beCpa / d.atcPerOrder,
    beIcMax: beCpa / d.icPerOrder,
    targetProfit,
    targetCpa,
    targetRoas: targetCpa > 0 ? aov / targetCpa : NaN,
    profitClicks: cpc > 0 && targetCpa > 0 ? targetCpa / cpc : NaN,
    profitReqCvr,
    profitReqAtcRate: profitReqCvr * d.atcPerOrder,
    profitAtcMax: targetCpa / d.atcPerOrder,
    profitReqIcRate: profitReqCvr * d.icPerOrder,
    profitIcMax: targetCpa / d.icPerOrder,
    cpc,
    cpm: cpcToCpm(cpc, d),
    atcPerOrder: d.atcPerOrder,
    icPerOrder: d.icPerOrder,
  };
}

export function getCvrTone(cvr: number): Tone {
  if (!Number.isFinite(cvr) || cvr <= 0) return 'bad';
  if (cvr <= CVR_BANDS.good) return 'good';
  if (cvr <= CVR_BANDS.watch) return 'watch';
  return 'bad';
}
