import type { Tone } from '@/types/workspace';

/** 盈利所需转化率的分档上限：不超过 good 为绿，不超过 watch 为黄，其余为红 */
export const CVR_BANDS = {
  good: 0.03,
  watch: 0.04,
  /** 超过 watch 但不超过该值时仍有调整空间，再往上建议直接放弃 */
  strained: 0.05,
} as const;

/** 零加购止损：花费到达此金额（或保本 CPA，取较小者）仍无加购即关停 */
export const ZERO_ATC_STOP_LOSS_USD = 26;

export const CPC_LINES = { healthy: 1, warning: 1.4 } as const;

export const AOV_LINES = { healthy: 63, warning: 40 } as const;

export interface BidTier {
  key: string;
  name: string;
  /** 相对保本 CPA 的倍数 */
  multiplier: number;
}

export const COST_CAP_TIERS = [
  { key: 'cost-1', name: '求稳', multiplier: 0.95, tone: 'good' },
  { key: 'cost-2', name: '起量', multiplier: 1.2, tone: 'watch' },
  { key: 'cost-3', name: '冲量', multiplier: 1.4, tone: 'bad' },
] as const satisfies readonly (BidTier & { tone: Tone })[];

export const BID_CAP_TIERS: readonly BidTier[] = [
  { key: 'bid-1', name: '起步', multiplier: 1.15 },
  { key: 'bid-2', name: '提价', multiplier: 1.45 },
  { key: 'bid-3', name: '高位', multiplier: 1.75 },
  { key: 'bid-4', name: '极限', multiplier: 2.35 },
];
