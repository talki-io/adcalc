export const APP_NAME = 'AdCalc';

export const STORAGE_KEY = 'adcalc.workspace.v1';

/** 外观偏好单独存放，不随配置导出。index.html 的首屏脚本也读取它，改名时两处一起改 */
export const THEME_STORAGE_KEY = 'adcalc.theme';

export const EXPORT_FILENAME = 'meta-profit-model-backup.json';

/** 出错提示停留更久，留出阅读时间 */
export const TOAST_DURATION_MS = { good: 2400, watch: 4000, bad: 6000 } as const;

/** 各列表每页最多显示的行数。SKU 行含折算金额、行高较大，所以少放几行 */
export const PAGE_SIZE = { skuRows: 6, quickRows: 10, cpcRows: 10, diagAdsets: 10 } as const;
