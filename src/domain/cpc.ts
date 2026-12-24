import { CVR_BANDS } from '@/config/thresholds';
import { calcUnitEconomics, cpcToCpm, deriveFunnel } from '@/domain/funnel';
import type { CpcParams, CpcRow, FunnelParams, Verdict } from '@/types/workspace';

const MIN_CPC = 0.01;

export interface CpcSensitivity {
  cpm: number;
  beClicks: number;
  targetClicks: number;
  beCvr: number;
  targetCvr: number;
  targetAtcRate: number;
  targetIcRate: number;
  feasibility: Verdict;
}

export function judgeFeasibility(requiredCvr: number): Verdict {
  if (!Number.isFinite(requiredCvr) || requiredCvr <= 0) {
    return { code: 'unprofitable', text: '不花广告费也达不到目标净利', tone: 'bad' };
  }
  if (requiredCvr <= CVR_BANDS.good) {
    return { code: 'easy', text: '门槛低，可以加预算', tone: 'good' };
  }
  if (requiredCvr <= CVR_BANDS.watch) {
    return { code: 'moderate', text: '门槛适中，继续优化', tone: 'watch' };
  }
  if (requiredCvr <= CVR_BANDS.strained) {
    return { code: 'strained', text: '门槛偏高，先提客单价或换市场', tone: 'bad' };
  }
  return { code: 'too-hard', text: '门槛过高，避开这类高价市场', tone: 'bad' };
}

export function calcCpcSensitivity(
  funnelParams: FunnelParams,
  cpcParams: CpcParams,
  row: CpcRow,
): CpcSensitivity {
  const { beCpa, targetCpa } = calcUnitEconomics(funnelParams, cpcParams);
  const derived = deriveFunnel(funnelParams);
  const cpc = Math.max(MIN_CPC, row.cpc);
  const targetCvr = targetCpa > 0 ? cpc / targetCpa : NaN;
  return {
    cpm: cpcToCpm(cpc, derived),
    beClicks: beCpa > 0 ? beCpa / cpc : NaN,
    targetClicks: targetCpa > 0 ? targetCpa / cpc : NaN,
    beCvr: beCpa > 0 ? cpc / beCpa : NaN,
    targetCvr,
    targetAtcRate: targetCvr * derived.atcPerOrder,
    targetIcRate: targetCvr * derived.icPerOrder,
    feasibility: judgeFeasibility(targetCvr),
  };
}
