import { describe, expect, it } from 'vitest';
import type { Verdict, WorkspaceData } from '@/types/workspace';
import baseline from './__fixtures__/reference-results.json';
import { calcCpcSensitivity, judgeFeasibility } from './cpc';
import { diagnoseAdset } from './diagnosis';
import { calcUnitEconomics, deriveFunnel, getCvrTone } from './funnel';
import { calcSkuMetrics } from './sku';

/** 与基准文件采用相同的编码：NaN 与 Infinity 在 JSON 中以字符串保存 */
const encode = (value: unknown): unknown =>
  JSON.parse(
    JSON.stringify(value, (_key, v: unknown) =>
      typeof v === 'number' && !Number.isFinite(v) ? String(v) : v,
    ),
  );

/** 只比对结论本身，文案可以自由调整 */
const toOutcome = ({ code, tone }: Verdict) => ({ code, tone });

// 基准结果由原版工具的计算函数产生：第 0 组为默认数据，其余为随机与边界参数
describe('计算结果与原版一致', () => {
  it.each(baseline.map((item, index) => [index, item] as const))('第 %i 组', (_index, item) => {
    const input = item.input as WorkspaceData;
    const { funnelParams } = input;
    const reference = calcUnitEconomics(funnelParams, input.scenarios[input.diagRefIndex]!);

    const actual = {
      sku: input.skuRows.map((row) => calcSkuMetrics(row, input.skuParams)),
      derived: deriveFunnel(funnelParams),
      quick: input.quickRows.map((row) => calcUnitEconomics(funnelParams, row)),
      scenarios: input.scenarios.map((row) => calcUnitEconomics(funnelParams, row)),
      cpc: input.cpcRows.map((row) => {
        const { feasibility, ...metrics } = calcCpcSensitivity(funnelParams, input.cpcParams, row);
        return { ...metrics, cvrTone: getCvrTone(metrics.targetCvr), feas: toOutcome(feasibility) };
      }),
      diag: input.diagAdsets.map((row) => toOutcome(diagnoseAdset(row, reference))),
    };

    expect(encode(actual)).toEqual(item.expected);
  });
});

describe('分档边界', () => {
  it('转化率恰好等于上限时归入较好的一档', () => {
    expect(getCvrTone(0.03)).toBe('good');
    expect(getCvrTone(0.04)).toBe('watch');
    expect(getCvrTone(0.0401)).toBe('bad');
    expect(judgeFeasibility(0.05).code).toBe('strained');
    expect(judgeFeasibility(0.0501).code).toBe('too-hard');
  });
});
