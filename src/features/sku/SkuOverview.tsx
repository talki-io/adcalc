import { summarizeSkus } from '@/domain/overview';
import { formatPercent, formatUsd } from '@/shared/lib/format';
import { InfoRibbon } from '@/shared/ui/InfoRibbon';
import { useWorkspaceStore } from '@/store/workspaceStore';

export function SkuOverview() {
  const rows = useWorkspaceStore((state) => state.workspace.skuRows);
  const params = useWorkspaceStore((state) => state.workspace.skuParams);
  const { total, profitable, onTarget, profit, margin } = summarizeSkus(rows, params);

  return (
    <InfoRibbon
      label="SKU 概览"
      items={[
        {
          label: '正在盈利',
          value: `${profitable} / ${total}`,
          detail: `${onTarget} 个达到 ${params.targetMargin}% 目标净利`,
        },
        {
          label: '单笔利润最高',
          value: formatUsd(profit.max?.value ?? NaN),
          detail: profit.max?.name,
        },
        {
          label: '单笔利润最低',
          value: formatUsd(profit.min?.value ?? NaN),
          detail: profit.min?.name,
          tone: (profit.min?.value ?? 0) < 0 ? 'bad' : undefined,
        },
        {
          label: '毛利率范围',
          value: `${formatPercent(margin.min?.value ?? NaN).replace('%', '')} – ${formatPercent(margin.max?.value ?? NaN)}`,
          detail: '已扣除广告费',
        },
      ]}
    />
  );
}
