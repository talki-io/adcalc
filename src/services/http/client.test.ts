import { expect, it, vi } from 'vitest';
import { z } from 'zod';
import { post } from './client';
import { ENDPOINTS } from './endpoints';

const options = { schema: z.object({ ok: z.boolean() }), baseUrl: 'https://api.example.com' };
const mockFetch = (implementation: typeof fetch) =>
  vi.spyOn(globalThis, 'fetch').mockImplementation(implementation);

it('返回通过校验的数据', async () => {
  const fetchSpy = mockFetch(async () => Response.json({ ok: true }));
  await expect(post(ENDPOINTS.aiAnalysis, { a: 1 }, options)).resolves.toEqual({ ok: true });
  expect(fetchSpy).toHaveBeenCalledWith(
    'https://api.example.com/ai/analysis',
    expect.objectContaining({ method: 'POST', body: '{"a":1}' }),
  );
});

it('未配置后端时不发请求', async () => {
  const fetchSpy = mockFetch(async () => Response.json({}));
  await expect(post(ENDPOINTS.aiAnalysis, {}, { ...options, baseUrl: '' })).rejects.toMatchObject({
    kind: 'not-configured',
  });
  expect(fetchSpy).not.toHaveBeenCalled();
});

it.each([
  ['http', async () => new Response('Bad Gateway', { status: 502 })],
  ['invalid-response', async () => Response.json({ ok: 'yes' })],
  ['invalid-response', async () => new Response('<html>')],
  ['network', async () => Promise.reject(new TypeError('fetch failed'))],
] as const)('把失败归类为 %s', async (kind, implementation) => {
  mockFetch(implementation);
  await expect(post(ENDPOINTS.aiAnalysis, {}, options)).rejects.toMatchObject({ kind });
});

const hang: typeof fetch = (_url, init) =>
  new Promise((_resolve, reject) => {
    const signal = init!.signal!;
    if (signal.aborted) reject(signal.reason);
    signal.addEventListener('abort', () => reject(signal.reason));
  });

it('超时后报告 timeout', async () => {
  mockFetch(hang);
  await expect(post(ENDPOINTS.aiAnalysis, {}, { ...options, timeoutMs: 10 })).rejects.toMatchObject(
    { kind: 'timeout' },
  );
});

it('调用方主动取消时原样抛出 AbortError', async () => {
  mockFetch(hang);
  const controller = new AbortController();
  const request = post(ENDPOINTS.aiAnalysis, {}, { ...options, signal: controller.signal });
  controller.abort();
  await expect(request).rejects.toMatchObject({ name: 'AbortError' });
});
