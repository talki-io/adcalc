import { beforeEach, describe, expect, it, vi } from 'vitest';
import { STORAGE_KEY } from '@/config/app';
import { DEFAULT_WORKSPACE } from '@/config/defaults';
import { getWorkspaceData, useWorkspaceStore } from './workspaceStore';

const store = () => useWorkspaceStore.getState();
const scenario = (index: number) => store().workspace.scenarios[index]!;

beforeEach(() => store().resetAll());

it('默认数据往返后不变，且不包含运行时 id', () => {
  expect(getWorkspaceData()).toEqual(DEFAULT_WORKSPACE);
});

it('每次修改都写入本地存储', () => {
  store().setSkuParam('fx', '7');
  expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).skuParams.fx).toBe(7);
  expect(store().saved).toBe(true);
});

it('本地存储不可用时标记为未保存，修改仍然生效', () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new DOMException('quota', 'QuotaExceededError');
  });
  store().setSkuParam('fx', '7');
  expect(store().saved).toBe(false);
  expect(store().workspace.skuParams.fx).toBe(7);
});

it('无效的参数输入落到该参数的后备值', () => {
  store().setFunnelParam('fx', '');
  store().setFunnelParam('atcToIc', '-5');
  store().setFunnelParam('payFeeRate', '');
  expect(store().workspace.funnelParams).toMatchObject({ fx: 7.2, atcToIc: 1, payFeeRate: 0 });
});

it('新增行使用递增的名称，最后一行不能删除', () => {
  store().addRow('skuRows');
  expect(store().workspace.skuRows.at(-1)!.name).toBe('SKU-6');
  for (const row of store().workspace.quickRows) store().removeRow('quickRows', row.id);
  expect(store().workspace.quickRows).toHaveLength(1);
});

describe('方案的 CPC 与千展', () => {
  it('修改千展时按基准 CTR 与频次反算 CPC', () => {
    store().setFunnelParam('baseFreq', '1.5');
    store().setScenarioCpm(scenario(0).id, '30');
    expect(scenario(0).cpc).toBeCloseTo((30 * 1.5) / (1000 * 0.03), 10);
  });

  it('清空时采用当前的基准 CPC', () => {
    store().setScenarioCpc(scenario(0).id, '2');
    store().setScenarioCpc(scenario(0).id, '');
    expect(scenario(0).cpc).toBe(0.9);
  });

  it('可以让所有方案重新跟随基准', () => {
    store().setScenarioCpc(scenario(1).id, '2');
    store().resetScenarioTraffic();
    expect(store().workspace.scenarios.every((row) => row.cpc === null)).toBe(true);
  });
});

describe('删除方案时的诊断对照', () => {
  it('删除前面的方案，仍对照原来选中的方案', () => {
    const selected = scenario(2).name;
    store().removeRow('scenarios', scenario(0).id);
    expect(scenario(store().workspace.diagRefIndex).name).toBe(selected);
  });

  it('选中的方案本身是最后一个且被删除时，回到第一个', () => {
    store().setDiagnosisReference(4);
    store().removeRow('scenarios', scenario(4).id);
    expect(store().workspace.diagRefIndex).toBe(0);
  });
});
