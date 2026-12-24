import { z } from 'zod';

const envSchema = z.object({
  VITE_API_BASE_URL: z.union([z.literal(''), z.url()]).default(''),
});

const parsed = envSchema.parse(import.meta.env);

/** 环境变量的唯一入口，其他模块不要直接读取 import.meta.env */
export const env = {
  /** 空字符串表示没有后端，应用以纯本地模式运行 */
  apiBaseUrl: parsed.VITE_API_BASE_URL.replace(/\/+$/, ''),
} as const;
