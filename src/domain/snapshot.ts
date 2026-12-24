import { calcCpcSensitivity } from '@/domain/cpc';
import { calcAdsetCosts, diagnoseAdset } from '@/domain/diagnosis';
import { calcUnitEconomics, deriveFunnel } from '@/domain/funnel';
import { calcBidLadder, calcSkuMetrics } from '@/domain/sku';
import type { WorkspaceData } from '@/types/workspace';

/**
 * 把整个工作区的「输入 + 计算结果」整理成一份数据，供 AI 分析等外部消费者使用。
 * 指标由这里统一算好，模型只负责解读，不需要自己做算术。
 */
export function buildAnalysisSnapshot(data: WorkspaceData) {
  const { skuParams, funnelParams, cpcParams } = data;
  const reference = data.scenarios[data.diagRefIndex] ?? data.scenarios[0];
  const referenceMetrics = reference && calcUnitEconomics(funnelParams, reference);

  return {
    sku: {
      params: skuParams,
      rows: data.skuRows.map((input) => {
        const metrics = calcSkuMetrics(input, skuParams);
        return { input, metrics, bids: calcBidLadder(metrics.becpa) };
      }),
    },
    funnel: {
      params: funnelParams,
      derived: deriveFunnel(funnelParams),
      scenarios: data.scenarios.map((input) => ({
        input,
        metrics: calcUnitEconomics(funnelParams, input),
      })),
    },
    cpc: {
      params: cpcParams,
      rows: data.cpcRows.map((input) => ({
        input,
        metrics: calcCpcSensitivity(funnelParams, cpcParams, input),
      })),
    },
    diagnosis: {
      reference: reference?.name ?? null,
      adsets: referenceMetrics
        ? data.diagAdsets.map((input) => ({
            input,
            costs: calcAdsetCosts(input),
            verdict: diagnoseAdset(input, referenceMetrics),
          }))
        : [],
    },
  };
}

export type AnalysisSnapshot = ReturnType<typeof buildAnalysisSnapshot>;
