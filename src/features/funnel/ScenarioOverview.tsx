import { CVR_BANDS } from '@/config/thresholds';
import { getCvrTone } from '@/domain/funnel';
import { summarizeScenarios } from '@/domain/overview';
import { formatPercent, formatThreshold, formatUsd } from '@/shared/lib/format';
import { InfoRibbon } from '@/shared/ui/InfoRibbon';
import { useWorkspaceStore } from '@/store/workspaceStore';

export function ScenarioOverview() {
  const scenarios = useWorkspaceStore((state) => state.workspace.scenarios);
  const params = useWorkspaceStore((state) => state.workspace.funnelParams);
  const { total, easy, requiredCvr, beCpa } = summarizeScenarios(scenarios, params);
  const { min, max } = requiredCvr;

  return (
    <InfoRibbon
      label="定价方案概览"
      items={[
        {
          label: '易跑赢的方案',
          value: `${easy} / ${total}`,
          detail: `所需转化率在 ${formatThreshold(CVR_BANDS.good)} 以内`,
        },
        {
          label: '所需转化率最低',
          value: formatPercent(min?.value ?? NaN),
          detail: min?.name ?? '没有能盈利的方案',
          tone: min ? getCvrTone(min.value) : undefined,
        },
        {
          label: '所需转化率最高',
          value: formatPercent(max?.value ?? NaN),
          detail: max?.name ?? '没有能盈利的方案',
          tone: max ? getCvrTone(max.value) : undefined,
        },
        {
          label: '保本 CPA 最高',
          value: formatUsd(beCpa.max?.value ?? NaN),
          detail: beCpa.max?.name,
        },
      ]}
    />
  );
}
