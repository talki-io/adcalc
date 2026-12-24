import { env } from '@/config/env';
import { buildAnalysisSnapshot } from '@/domain/snapshot';
import {
  analysisReportSchema,
  type AnalysisReport,
  type AnalysisRequest,
  type AnalysisScope,
} from '@/services/ai/contract';
import { post } from '@/services/http/client';
import { ENDPOINTS } from '@/services/http/endpoints';
import type { WorkspaceData } from '@/types/workspace';

/** 未配置后端时为 false，界面据此决定是否展示 AI 入口 */
export const isAnalysisAvailable = (): boolean => env.apiBaseUrl !== '';

export function requestAnalysis(
  workspace: WorkspaceData,
  scope: AnalysisScope,
  options: { question?: string; signal?: AbortSignal; baseUrl?: string } = {},
): Promise<AnalysisReport> {
  const { question, signal, baseUrl } = options;
  // 只发送当前模块的数据，避免把无关的经营数据传出去
  const request: AnalysisRequest = {
    scope,
    snapshot: { [scope]: buildAnalysisSnapshot(workspace)[scope] } as AnalysisRequest['snapshot'],
    question,
  };
  return post(ENDPOINTS.aiAnalysis, request, { schema: analysisReportSchema, signal, baseUrl });
}
