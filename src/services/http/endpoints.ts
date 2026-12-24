/** 所有后端接口路径集中在此维护，业务代码不要手写 URL */
export const ENDPOINTS = {
  aiAnalysis: '/ai/analysis',
} as const;

export type Endpoint = (typeof ENDPOINTS)[keyof typeof ENDPOINTS];
