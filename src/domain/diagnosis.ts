import { CPC_LINES, ZERO_ATC_STOP_LOSS_USD } from '@/config/thresholds';
import type { UnitEconomics } from '@/domain/funnel';
import type { Adset, Verdict } from '@/types/workspace';

/** 判断广告组所需的参照线，来自选定的定价方案 */
export type DiagnosisReference = Pick<UnitEconomics, 'beCpa' | 'beAtcMax' | 'profitAtcMax'>;

/** 实测 CPC 与单次加购成本，分母为 0 时记 0 */
export function calcAdsetCosts({ spend, clicks, atc }: Adset) {
  return {
    cpc: clicks > 0 ? spend / clicks : 0,
    costPerAtc: atc > 0 ? spend / atc : 0,
  };
}

/** 零加购止损线：达到固定金额或保本 CPA 中较小的一个，仍无加购即关停 */
export const getZeroAtcStopLoss = ({ beCpa }: Pick<DiagnosisReference, 'beCpa'>): number =>
  Math.max(0, Math.min(ZERO_ATC_STOP_LOSS_USD, beCpa));

export function diagnoseAdset(adset: Adset, ref: DiagnosisReference): Verdict {
  const { cpc, costPerAtc } = calcAdsetCosts(adset);

  if (adset.spend <= 0) {
    return { code: 'no-spend', text: '还没有花费，先等数据', tone: 'watch' };
  }

  if (adset.atc === 0) {
    const stopLoss = getZeroAtcStopLoss(ref);
    if (adset.spend >= stopLoss) {
      return { code: 'stop-loss', text: '到止损线仍无加购，建议关停', tone: 'bad' };
    }
    // 没有点击就算不出 CPC，不能当作点击便宜
    if (adset.clicks <= 0) {
      return { code: 'no-clicks', text: '有花费但没有点击，检查素材', tone: 'watch' };
    }
    if (cpc > CPC_LINES.warning) {
      return { code: 'expensive-clicks', text: 'CPC 偏高且无加购，留意高价流量', tone: 'bad' };
    }
    const limit = Number(stopLoss.toFixed(2));
    return { code: 'below-stop-loss', text: `未到止损线，跑到 $${limit} 再判断`, tone: 'good' };
  }

  if (costPerAtc <= ref.profitAtcMax) {
    return { code: 'atc-profitable', text: '加购成本达到盈利线，继续跑', tone: 'good' };
  }
  if (costPerAtc <= ref.beAtcMax) {
    return { code: 'atc-break-even', text: '加购成本在保本线内，等待出单', tone: 'watch' };
  }
  return { code: 'atc-over-limit', text: '加购成本超过保本线，有亏损风险', tone: 'bad' };
}
