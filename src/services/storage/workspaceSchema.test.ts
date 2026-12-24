import { expect, it } from 'vitest';
import { DEFAULT_WORKSPACE } from '@/config/defaults';
import baseline from '@/domain/__fixtures__/reference-results.json';
import { parseWorkspace } from './workspaceSchema';

it('可以完整导入原版工具导出的配置', () => {
  const input = baseline[5]!.input;
  expect(parseWorkspace(JSON.stringify(input))).toEqual({ ok: true, data: input });
});

it('旧版配置缺少的模块和参数用默认值补齐', () => {
  const { baseFreq: _baseFreq, ...oldParams } = DEFAULT_WORKSPACE.funnelParams;
  const result = parseWorkspace(JSON.stringify({ funnelParams: { ...oldParams, baseCpc: 1.5 } }));
  expect(result).toEqual({
    ok: true,
    data: {
      ...DEFAULT_WORKSPACE,
      funnelParams: { ...DEFAULT_WORKSPACE.funnelParams, baseCpc: 1.5 },
    },
  });
});

it('超出允许范围的参数按规则修正，越界的对照方案回到第一个', () => {
  const result = parseWorkspace(
    JSON.stringify({ skuParams: { ...DEFAULT_WORKSPACE.skuParams, fx: -1 }, diagRefIndex: 99 }),
  );
  expect(result.ok && result.data.skuParams.fx).toBe(0.01);
  expect(result.ok && result.data.diagRefIndex).toBe(0);
});

it.each([
  ['{', '文件不是有效的 JSON'],
  ['[]', '文件内容不是测算配置'],
  ['{"foo":1}', '文件里没有找到测算配置'],
  ['{"scenarios":[]}', '字段 scenarios 的内容不正确'],
  ['{"skuParams":{"fx":"6.7"}}', '字段 skuParams.fx 的内容不正确'],
  ['{"quickRows":[{"aov":1,"tier":"3","cpc":1}]}', '字段 quickRows.0.tier 的内容不正确'],
])('拒绝 %s 并说明原因', (json, reason) => {
  expect(parseWorkspace(json)).toEqual({ ok: false, reason });
});
