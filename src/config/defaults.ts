import type { Adset, CpcRow, QuickRow, Scenario, SkuRow, WorkspaceData } from '@/types/workspace';

/** 首次打开与「恢复默认」时使用的示例数据 */
export const DEFAULT_WORKSPACE: WorkspaceData = {
  skuParams: { feeRate: 2.9, fixedFee: 0.3, fx: 6.7, targetMargin: 20 },
  skuRows: [
    { name: 'SKU-A', price: 38, costRmb: 20, shipRmb: 38, actualCpa: 18 },
    { name: 'SKU-B', price: 40, costRmb: 20, shipRmb: 40, actualCpa: 21 },
    { name: 'SKU-C', price: 55, costRmb: 65, shipRmb: 50, actualCpa: 20 },
    { name: 'SKU-D', price: 55, costRmb: 65, shipRmb: 40, actualCpa: 20 },
    { name: 'SKU-E', price: 65, costRmb: 76, shipRmb: 130, actualCpa: 20 },
  ],
  funnelParams: {
    fx: 7.2,
    cost1Rmb: 20,
    ship1Rmb: 40,
    cost2Rmb: 60,
    ship2Rmb: 50,
    payFeeRate: 5,
    targetMargin: 20,
    atcToIc: 50,
    icToPur: 50,
    baseCpc: 0.9,
    baseCtr: 3,
    baseFreq: 1,
  },
  quickRows: [
    { aov: 48, tier: '1', cpc: 0.95 },
    { aov: 72, tier: '2', cpc: 1 },
  ],
  scenarios: [
    { name: '方案 1：单件，运费另收', tier: '1', aov: 40, cpc: null },
    { name: '方案 2：单件标准价', tier: '1', aov: 42, cpc: null },
    { name: '方案 3：单件高价位', tier: '1', aov: 50, cpc: null },
    { name: '方案 4：两件 6 折', tier: '2', aov: 54, cpc: null },
    { name: '方案 5：两件 7 折', tier: '2', aov: 63, cpc: null },
  ],
  cpcParams: { aov: 50, tier: '1' },
  cpcRows: [
    { label: '英加澳新，素材较好', cpc: 0.7 },
    { label: '英加澳新，素材一般', cpc: 1 },
    { label: '多国混投 (含美国)', cpc: 1.44 },
    { label: '只投美国，千展较高', cpc: 1.89 },
    { label: '自选档位 1', cpc: 0.85 },
    { label: '自选档位 2', cpc: 1.25 },
  ],
  diagRefIndex: 2,
  diagAdsets: [
    { name: '示例 1：多国混投 (含美国)', spend: 11.52, clicks: 8, atc: 1 },
    { name: '示例 2：英加澳新四国', spend: 3.95, clicks: 4, atc: 0 },
    { name: '示例 3：只投美国', spend: 7.57, clicks: 4, atc: 1 },
    { name: '在这里填你的广告组', spend: 20, clicks: 20, atc: 2 },
  ],
};

/** 点击「新增」时的初始行，position 从 1 开始 */
export const NEW_ROW = {
  skuRows: (position: number): SkuRow => ({
    name: `SKU-${position}`,
    price: 37,
    costRmb: 20,
    shipRmb: 40,
    actualCpa: 20,
  }),
  quickRows: (): QuickRow => ({ aov: 37, tier: '1', cpc: 0.85 }),
  scenarios: (position: number): Scenario => ({
    name: `方案 ${position}：自定义单件`,
    tier: '1',
    aov: 37,
    cpc: null,
  }),
  cpcRows: (): CpcRow => ({ label: '新流量档位', cpc: 0.9 }),
  diagAdsets: (): Adset => ({ name: '新广告组', spend: 0, clicks: 0, atc: 0 }),
} as const;
