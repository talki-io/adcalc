import { AOV_LINES, CPC_LINES } from '@/config/thresholds';
import { getZeroAtcStopLoss } from '@/domain/diagnosis';
import type { UnitEconomics } from '@/domain/funnel';
import { formatUsd } from '@/shared/lib/format';

export interface DiagnosisRule {
  metric: string;
  healthy: number;
  warning: number;
  action: string;
}

/** 前三条随所选方案变化，CPC 与客单价使用固定的经验线 */
export function buildDiagnosisRules(ref: UnitEconomics, targetMargin: number): DiagnosisRule[] {
  return [
    {
      metric: '单次加购成本 (Cost/ATC)',
      healthy: ref.profitAtcMax,
      warning: ref.beAtcMax,
      action: `高于保本上限，或投放满 48 小时、花到 ${formatUsd(getZeroAtcStopLoss(ref))} 仍没有加购，就关停换品，不再追加预算。`,
    },
    {
      metric: '单次结账成本 (Cost/IC)',
      healthy: ref.profitIcMax,
      warning: ref.beIcMax,
      action: '加购成本正常、结账成本却翻倍时，先检查购物车里的运费提示、币种切换和页面加载速度。',
    },
    {
      metric: '单次出单成本 (CPA)',
      healthy: ref.targetCpa,
      warning: ref.beCpa,
      action: `低于健康线时每单能留下 ${targetMargin}% 净利，可以扩量；连续两天高于保本线就止损。`,
    },
    {
      metric: '单次点击成本 (CPC)',
      healthy: CPC_LINES.healthy,
      warning: CPC_LINES.warning,
      action:
        'CPC 越高，盈利需要的转化率越高。先去掉昂贵的市场，把预算集中到点击便宜的地方，并多测几组点击率高的素材。',
    },
    {
      metric: '客单价杠杆 (AOV)',
      healthy: AOV_LINES.healthy,
      warning: AOV_LINES.warning,
      action:
        '用“两件 7 折”这类组合优惠提高客单价，盈利需要的转化率会随之下降。低价引流款不要参加统一折扣。',
    },
  ];
}
