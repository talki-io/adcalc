/** 成本档位：单件发货，或两件凑单合并发货 */
export type CostTier = '1' | '2';

/** 红黄绿三色预警 */
export type Tone = 'good' | 'watch' | 'bad';

export interface Verdict {
  /** 结论的稳定标识，调整文案时不变 */
  code: string;
  text: string;
  tone: Tone;
}

/** 百分比字段一律存「百分数」（20 表示 20%），与界面输入一致，计算时再除以 100 */
export interface SkuParams {
  feeRate: number;
  fixedFee: number;
  fx: number;
  targetMargin: number;
}

export interface FunnelParams {
  fx: number;
  cost1Rmb: number;
  ship1Rmb: number;
  cost2Rmb: number;
  ship2Rmb: number;
  payFeeRate: number;
  targetMargin: number;
  atcToIc: number;
  icToPur: number;
  baseCpc: number;
  baseCtr: number;
  baseFreq: number;
}

export interface CpcParams {
  aov: number;
  tier: CostTier;
}

export interface SkuRow {
  name: string;
  price: number;
  costRmb: number;
  shipRmb: number;
  actualCpa: number;
}

export interface QuickRow {
  aov: number;
  tier: CostTier;
  cpc: number;
}

export interface Scenario {
  name: string;
  tier: CostTier;
  aov: number;
  /** null 表示跟随漏斗参数里的基准 CPC */
  cpc: number | null;
}

export interface CpcRow {
  label: string;
  cpc: number;
}

export interface Adset {
  name: string;
  spend: number;
  clicks: number;
  atc: number;
}

/** 导出文件与本地存储使用的格式，字段与原版工具的 JSON 一致，可以互相导入 */
export interface WorkspaceData {
  skuParams: SkuParams;
  skuRows: SkuRow[];
  funnelParams: FunnelParams;
  quickRows: QuickRow[];
  scenarios: Scenario[];
  cpcParams: CpcParams;
  cpcRows: CpcRow[];
  diagRefIndex: number;
  diagAdsets: Adset[];
}

/** 运行时给每一行附加的稳定标识，只用于界面渲染与更新，不写入存储 */
export type WithId<T> = T & { id: string };

export type RowCollection = 'skuRows' | 'quickRows' | 'scenarios' | 'cpcRows' | 'diagAdsets';

export type Workspace = Omit<WorkspaceData, RowCollection> & {
  [K in RowCollection]: WithId<WorkspaceData[K][number]>[];
};
