import { expect, it, vi } from 'vitest';
import { DEFAULT_WORKSPACE } from '@/config/defaults';
import { isAnalysisAvailable, requestAnalysis } from './analysisService';

it('默认的纯本地模式下不可用', () => {
  expect(isAnalysisAvailable()).toBe(false);
});

it('只发送所选模块的输入与计算结果', async () => {
  const report = { summary: '整体健康', findings: [] };
  const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json(report));

  await expect(
    requestAnalysis(DEFAULT_WORKSPACE, 'diagnosis', { baseUrl: 'https://api.example.com' }),
  ).resolves.toEqual(report);

  const body = JSON.parse(fetchSpy.mock.calls[0]![1]!.body as string);
  expect(body.scope).toBe('diagnosis');
  expect(Object.keys(body.snapshot)).toEqual(['diagnosis']);
  expect(body.snapshot.diagnosis.reference).toBe(DEFAULT_WORKSPACE.scenarios[2]!.name);
  expect(body.snapshot.diagnosis.adsets).toHaveLength(4);
});
