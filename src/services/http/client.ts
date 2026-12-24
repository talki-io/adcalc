import type { z } from 'zod';
import { env } from '@/config/env';
import type { Endpoint } from '@/services/http/endpoints';

export type ApiErrorKind = 'not-configured' | 'network' | 'timeout' | 'http' | 'invalid-response';

export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  readonly status?: number;

  constructor(kind: ApiErrorKind, message: string, options?: { status?: number; cause?: unknown }) {
    super(message, { cause: options?.cause });
    this.name = 'ApiError';
    this.kind = kind;
    this.status = options?.status;
  }
}

interface PostOptions<T> {
  /** 响应必须通过该 schema 校验才会返回给调用方 */
  schema: z.ZodType<T>;
  baseUrl?: string;
  timeoutMs?: number;
  signal?: AbortSignal;
}

/** 全站唯一的请求出口：统一处理地址、超时、错误与响应校验 */
export async function post<T>(
  endpoint: Endpoint,
  body: unknown,
  { schema, baseUrl = env.apiBaseUrl, timeoutMs = 30_000, signal }: PostOptions<T>,
): Promise<T> {
  if (!baseUrl) throw new ApiError('not-configured', '尚未配置后端服务地址');

  const timeout = AbortSignal.timeout(timeoutMs);
  let response: Response;
  let payload: unknown;
  try {
    response = await fetch(`${baseUrl}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    });
    payload = await response.json().catch((cause: unknown) => {
      // 响应体不是 JSON 时交给后面的状态码与 schema 检查处理；中断则继续向外抛
      if (cause instanceof SyntaxError) return undefined;
      throw cause;
    });
  } catch (cause) {
    if (signal?.aborted) throw cause;
    if (timeout.aborted) throw new ApiError('timeout', '服务响应超时', { cause });
    throw new ApiError('network', '无法连接到服务', { cause });
  }

  if (!response.ok) {
    throw new ApiError('http', `服务返回错误 (${response.status})`, { status: response.status });
  }

  const result = schema.safeParse(payload);
  if (!result.success) {
    throw new ApiError('invalid-response', '服务返回的数据格式不正确', { cause: result.error });
  }
  return result.data;
}
