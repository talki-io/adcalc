import { getCvrTone, type UnitEconomics } from '@/domain/funnel';
import { formatNumber, formatPercent, formatUsd } from '@/shared/lib/format';
import type { Tone } from '@/types/workspace';

interface MetricRow {
  label: string;
  value: (m: UnitEconomics) => string;
  emphasis?: boolean;
  tone?: (m: UnitEconomics) => Tone;
}

interface MetricGroup {
  title: string;
  hint: string;
  rows: MetricRow[];
}

/** 方案对比表中自动计算的指标，按「成本 → 保本 → 盈利 → 漏斗」分组 */
export const SCENARIO_METRIC_GROUPS: readonly MetricGroup[] = [
  {
    title: '每单成本',
    hint: '广告费之外的固定支出',
    rows: [
      { label: '硬成本', value: (m) => formatUsd(m.hardCost) },
      { label: '支付费', value: (m) => formatUsd(m.payFee) },
    ],
  },
  {
    title: '保本线',
    hint: '越过就亏',
    rows: [
      { label: '保本 CPA', value: (m) => formatUsd(m.beCpa), emphasis: true },
      { label: '保本 ROAS', value: (m) => formatNumber(m.beRoas, 2) },
      { label: '保本转化率', value: (m) => formatPercent(m.beCvr) },
      { label: '保本加购上限', value: (m) => formatUsd(m.beAtcMax) },
    ],
  },
  {
    title: '盈利线',
    hint: '守住就能赚到目标净利',
    rows: [
      { label: '每单目标净利', value: (m) => formatUsd(m.targetProfit) },
      { label: '目标 CPA', value: (m) => formatUsd(m.targetCpa), emphasis: true },
      { label: '目标 ROAS', value: (m) => formatNumber(m.targetRoas, 2) },
      { label: '盈利允许点击数', value: (m) => formatNumber(m.profitClicks) },
      {
        label: '盈利所需转化率',
        value: (m) => formatPercent(m.profitReqCvr),
        tone: (m) => getCvrTone(m.profitReqCvr),
      },
    ],
  },
  {
    title: '加购与结账',
    hint: '出单前就能盯的前置指标',
    rows: [
      { label: '加购次数 (每单)', value: (m) => formatNumber(m.atcPerOrder) },
      { label: '盈利所需加购率', value: (m) => formatPercent(m.profitReqAtcRate) },
      { label: '盈利加购上限', value: (m) => formatUsd(m.profitAtcMax), emphasis: true },
      { label: '结账次数 (每单)', value: (m) => formatNumber(m.icPerOrder) },
      { label: '盈利所需结账率', value: (m) => formatPercent(m.profitReqIcRate) },
      { label: '盈利结账上限', value: (m) => formatUsd(m.profitIcMax) },
    ],
  },
];
