import { z } from 'zod';
import type { AnalysisSnapshot } from '@/domain/snapshot';

export type AnalysisScope = keyof AnalysisSnapshot;

export interface AnalysisRequest<S extends AnalysisScope = AnalysisScope> {
  scope: S;
  snapshot: Pick<AnalysisSnapshot, S>;
  /** 用户的追问，不填则由服务端给出常规解读 */
  question?: string;
}

export const analysisReportSchema = z.object({
  summary: z.string(),
  findings: z.array(
    z.object({
      tone: z.enum(['good', 'watch', 'bad']),
      title: z.string(),
      detail: z.string(),
    }),
  ),
});

export type AnalysisReport = z.infer<typeof analysisReportSchema>;
