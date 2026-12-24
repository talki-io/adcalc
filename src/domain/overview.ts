import { CVR_BANDS } from '@/config/thresholds';
import { calcCpcSensitivity } from '@/domain/cpc';
import { calcAdsetCosts, diagnoseAdset, type DiagnosisReference } from '@/domain/diagnosis';
import { calcUnitEconomics } from '@/domain/funnel';
import { calcSkuMetrics, getCpaTone } from '@/domain/sku';
import type {
  Adset,
  CpcParams,
  CpcRow,
  FunnelParams,
  Scenario,
  SkuParams,
  SkuRow,
  Tone,
} from '@/types/workspace';

/** 某项指标的极值，以及它属于哪一行 */
export interface Extreme {
  name: string;
  value: number;
}

interface Range {
  min: Extreme | null;
  max: Extreme | null;
}

/** 忽略无意义的值（例如目标 CPA 为负时算不出转化率） */
function findRange(items: readonly Extreme[]): Range {
  const valid = items.filter((item) => Number.isFinite(item.value));
  const pick = (better: (a: number, b: number) => boolean) =>
    valid.reduce<Extreme | null>(
      (best, item) => (best === null || better(item.value, best.value) ? item : best),
      null,
    );
  return { min: pick((a, b) => a < b), max: pick((a, b) => a > b) };
}

/** SKU 页概览 */
export function summarizeSkus(rows: readonly SkuRow[], params: SkuParams) {
  const items = rows.map((row) => ({ row, metrics: calcSkuMetrics(row, params) }));
  return {
    total: rows.length,
    profitable: items.filter(({ metrics }) => metrics.profit > 0).length,
    onTarget: items.filter(({ row, metrics }) => getCpaTone(row.actualCpa, metrics) === 'good')
      .length,
    profit: findRange(items.map(({ row, metrics }) => ({ name: row.name, value: metrics.profit }))),
    margin: findRange(items.map(({ row, metrics }) => ({ name: row.name, value: metrics.margin }))),
  };
}

/** 漏斗页概览：比较各定价方案 */
export function summarizeScenarios(scenarios: readonly Scenario[], params: FunnelParams) {
  const items = scenarios.map((scenario) => ({
    name: scenario.name,
    metrics: calcUnitEconomics(params, scenario),
  }));
  return {
    total: scenarios.length,
    /** 所需转化率落在易跑赢区间的方案数 */
    easy: items.filter(({ metrics }) => metrics.profitReqCvr <= CVR_BANDS.good).length,
    requiredCvr: findRange(
      items.map(({ name, metrics }) => ({ name, value: metrics.profitReqCvr })),
    ),
    beCpa: findRange(items.map(({ name, metrics }) => ({ name, value: metrics.beCpa }))),
  };
}

/** CPC 页概览 */
export function summarizeCpc(
  rows: readonly CpcRow[],
  cpcParams: CpcParams,
  funnelParams: FunnelParams,
) {
  const { targetCpa } = calcUnitEconomics(funnelParams, cpcParams);
  /** 转化率做到健康区间上限时，仍能拿到目标净利的最高点击成本 */
  const maxCpc = targetCpa > 0 ? targetCpa * CVR_BANDS.watch : NaN;
  return {
    total: rows.length,
    maxCpc,
    affordable: rows.filter(
      (row) => calcCpcSensitivity(funnelParams, cpcParams, row).feasibility.tone !== 'bad',
    ).length,
    cpc: findRange(rows.map((row) => ({ name: row.label, value: row.cpc }))),
  };
}

/** 诊断页概览：把所有广告组合并成一个账户来看 */
export function summarizeAdsets(adsets: readonly Adset[], reference: DiagnosisReference) {
  const sum = (key: 'spend' | 'clicks' | 'atc') =>
    adsets.reduce((total, adset) => total + adset[key], 0);
  const totals = { spend: sum('spend'), clicks: sum('clicks'), atc: sum('atc') };
  const count: Record<Tone, number> = { good: 0, watch: 0, bad: 0 };
  for (const adset of adsets) count[diagnoseAdset(adset, reference).tone] += 1;
  return { total: adsets.length, ...totals, ...calcAdsetCosts({ name: '', ...totals }), count };
}
