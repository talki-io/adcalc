import type { FunnelParams, SkuParams } from '@/types/workspace';

/** 一个可编辑参数的完整定义：界面文案、单位、步长与取值规则都在这里维护 */
export interface ParamField {
  label: string;
  hint: string;
  step: number;
  prefix?: string;
  suffix?: string;
  /** 输入为空、为 0 或无法识别时采用的值 */
  fallback: number;
  /** 允许的最小值，不设则不限制 */
  min?: number;
}

export const SKU_PARAM_FIELDS: Record<keyof SkuParams, ParamField> = {
  feeRate: {
    label: 'Shopify Payments 费率',
    hint: '信用卡收款的费率',
    step: 0.1,
    suffix: '%',
    fallback: 0,
  },
  fixedFee: { label: '固定手续费', hint: '每笔订单固定收取', step: 0.01, prefix: '$', fallback: 0 },
  fx: {
    label: '汇率 (RMB/USD)',
    hint: '人民币成本换算成美元',
    step: 0.01,
    fallback: 6.7,
    min: 0.01,
  },
  targetMargin: {
    label: '目标净利润率',
    hint: '决定目标 CPA 的高低',
    step: 1,
    suffix: '%',
    fallback: 0,
  },
};

export const FUNNEL_PARAM_FIELDS: Record<keyof FunnelParams, ParamField> = {
  fx: { label: '汇率', hint: 'RMB / USD', step: 0.01, fallback: 7.2, min: 0.01 },
  payFeeRate: {
    label: '支付及汇损费率',
    hint: '收款手续费加换汇损失',
    step: 0.1,
    suffix: '%',
    fallback: 0,
  },
  targetMargin: {
    label: '目标净利润率',
    hint: '决定目标 CPA 的高低',
    step: 1,
    suffix: '%',
    fallback: 0,
  },
  cost1Rmb: { label: '单件货本', hint: '采购价', step: 1, prefix: '¥', fallback: 0 },
  ship1Rmb: { label: '单件运费', hint: '国际物流', step: 1, prefix: '¥', fallback: 0 },
  cost2Rmb: { label: '两件货本', hint: '采购价合计', step: 1, prefix: '¥', fallback: 0 },
  ship2Rmb: { label: '两件运费', hint: '合并发货', step: 1, prefix: '¥', fallback: 0 },
  atcToIc: {
    label: '加购 → 结账',
    hint: '加购后进入结账的比例',
    step: 1,
    suffix: '%',
    fallback: 50,
    min: 1,
  },
  icToPur: {
    label: '结账 → 出单',
    hint: '进入结账后付款的比例',
    step: 1,
    suffix: '%',
    fallback: 50,
    min: 1,
  },
  baseCpc: {
    label: '基准 CPC',
    hint: '每次链接点击的花费',
    step: 0.01,
    prefix: '$',
    fallback: 0.9,
    min: 0.01,
  },
  baseCtr: {
    label: '基准点击率 CTR',
    hint: '链接点击率，按独立用户计',
    step: 0.01,
    suffix: '%',
    fallback: 3,
    min: 0.01,
  },
  baseFreq: {
    label: '频次 (Frequency)',
    hint: '用独立用户数据时填，否则填 1',
    step: 0.01,
    fallback: 1,
    min: 0.01,
  },
};
