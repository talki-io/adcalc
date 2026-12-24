import type { ReactNode } from 'react';
import { CpcPage } from '@/features/cpc/CpcPage';
import { DiagnosisPage } from '@/features/diagnosis/DiagnosisPage';
import { FunnelPage } from '@/features/funnel/FunnelPage';
import { GlossaryPage } from '@/features/glossary/GlossaryPage';
import { SkuPage } from '@/features/sku/SkuPage';
import type { IconName } from '@/shared/ui/Icon';

export interface AppRoute {
  path: string;
  /** 导航中的短名称 */
  label: string;
  /** 手机底部标签栏使用的图标 */
  icon: IconName;
  title: string;
  description: string;
  /** 页面内是否有可修改的测算数据，决定是否显示输入说明与保存状态 */
  editable: boolean;
  element: ReactNode;
}

/** 新增模块时在这里登记，导航、标题与路由会一起生效 */
export const ROUTES: readonly AppRoute[] = [
  {
    path: '/sku',
    label: 'SKU 利润',
    icon: 'tag',
    title: 'SKU 利润与竞价阶梯',
    description: '算清每个 SKU 最多能花多少广告费，以及在 Meta 该出什么价。',
    editable: true,
    element: <SkuPage />,
  },
  {
    path: '/funnel',
    label: '漏斗推演',
    icon: 'funnel',
    title: '盈利与漏斗推演',
    description: '从客单价和成本倒推：点击、加购、结账各要做到什么水平才能盈利。',
    editable: true,
    element: <FunnelPage />,
  },
  {
    path: '/cpc',
    label: 'CPC 敏感度',
    icon: 'cursor',
    title: 'CPC 敏感度推演',
    description: '比较不同国家和素材的点击成本，看哪些流量买得起。',
    editable: true,
    element: <CpcPage />,
  },
  {
    path: '/diagnosis',
    label: '盯盘诊断',
    icon: 'pulse',
    title: '日常盯盘与实测诊断',
    description: '填入广告组的真实数据，判断该继续跑、再观察还是关停。',
    editable: true,
    element: <DiagnosisPage />,
  },
  {
    path: '/glossary',
    label: '指标说明',
    icon: 'book',
    title: '指标名称说明',
    description: '每个指标怎么算、说明什么、什么时候该注意。',
    editable: false,
    element: <GlossaryPage />,
  },
];
