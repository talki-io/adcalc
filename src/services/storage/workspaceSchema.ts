import { z } from 'zod';
import { DEFAULT_WORKSPACE } from '@/config/defaults';
import { FUNNEL_PARAM_FIELDS, SKU_PARAM_FIELDS, type ParamField } from '@/config/params';
import { parseNumber } from '@/shared/lib/number';
import type { FunnelParams, SkuParams, WorkspaceData } from '@/types/workspace';

const tier = z.enum(['1', '2']);
const number = z.number();

const rows = <T extends z.ZodType>(row: T) => z.array(row).min(1);

/** 参数缺失时补默认值，超出允许范围时按参数定义修正 */
function paramsSchema<T extends object>(fields: Record<keyof T, ParamField>, defaults: T) {
  return z.record(z.string(), z.unknown()).transform((input, ctx) => {
    const result = { ...defaults };
    for (const key of Object.keys(fields) as (keyof T & string)[]) {
      const value = input[key];
      if (value === undefined) continue;
      if (typeof value !== 'number') {
        ctx.addIssue({ code: 'custom', path: [key], message: '应为数字' });
        continue;
      }
      result[key] = parseNumber(value, fields[key]) as T[keyof T & string];
    }
    return result;
  });
}

const schema = z
  .object({
    skuParams: paramsSchema<SkuParams>(SKU_PARAM_FIELDS, DEFAULT_WORKSPACE.skuParams),
    skuRows: rows(
      z.object({
        name: z.string(),
        price: number,
        costRmb: number,
        shipRmb: number,
        actualCpa: number,
      }),
    ),
    funnelParams: paramsSchema<FunnelParams>(FUNNEL_PARAM_FIELDS, DEFAULT_WORKSPACE.funnelParams),
    quickRows: rows(z.object({ aov: number, tier, cpc: number })),
    scenarios: rows(
      z.object({ name: z.string(), tier, aov: number, cpc: number.nullable().default(null) }),
    ),
    cpcParams: z.object({ aov: number, tier }),
    cpcRows: rows(z.object({ label: z.string(), cpc: number })),
    diagRefIndex: z.int().nonnegative(),
    diagAdsets: rows(z.object({ name: z.string(), spend: number, clicks: number, atc: number })),
  })
  .partial();

export type ParseResult = { ok: true; data: WorkspaceData } | { ok: false; reason: string };

/** 解析导入文件或本地存储的内容；缺少的模块用默认数据补齐 */
export function parseWorkspace(json: string): ParseResult {
  let raw: unknown;
  try {
    raw = JSON.parse(json);
  } catch {
    return { ok: false, reason: '文件不是有效的 JSON' };
  }

  const result = schema.safeParse(raw);
  if (!result.success) {
    const path = result.error.issues[0]?.path.join('.');
    return { ok: false, reason: path ? `字段 ${path} 的内容不正确` : '文件内容不是测算配置' };
  }
  if (Object.keys(result.data).length === 0) {
    return { ok: false, reason: '文件里没有找到测算配置' };
  }

  const data: WorkspaceData = { ...structuredClone(DEFAULT_WORKSPACE), ...result.data };
  if (data.diagRefIndex >= data.scenarios.length) data.diagRefIndex = 0;
  return { ok: true, data };
}
