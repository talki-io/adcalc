import { useId } from 'react';
import { PAGE_SIZE } from '@/config/app';
import { CVR_BANDS } from '@/config/thresholds';
import { calcCpcSensitivity } from '@/domain/cpc';
import { calcUnitEconomics, getCvrTone } from '@/domain/funnel';
import { summarizeCpc } from '@/domain/overview';
import { formatNumber, formatPercent, formatThreshold, formatUsd } from '@/shared/lib/format';
import { parseNumber } from '@/shared/lib/number';
import { usePagination } from '@/shared/lib/usePagination';
import { Button, RemoveButton } from '@/shared/ui/Button';
import { DataTable, tableStyles as t } from '@/shared/ui/DataTable';
import { NumberField, TextField, TierSelect } from '@/shared/ui/fields';
import { InfoRibbon } from '@/shared/ui/InfoRibbon';
import layout from '@/shared/ui/layout.module.css';
import { LineTrack, LineTrackHead } from '@/shared/ui/LineTrack';
import { Pager } from '@/shared/ui/Pager';
import paramStyles from '@/shared/ui/ParamInput.module.css';
import { Sheet, SheetBody } from '@/shared/ui/Sheet';
import { VerdictBadge } from '@/shared/ui/VerdictBadge';
import { useWorkspaceStore } from '@/store/workspaceStore';

export function CpcPage() {
  return (
    <>
      <CpcOverview />
      <CpcParamsPanel />
      <CpcSensitivityTable />
    </>
  );
}

function CpcOverview() {
  const rows = useWorkspaceStore((state) => state.workspace.cpcRows);
  const cpcParams = useWorkspaceStore((state) => state.workspace.cpcParams);
  const funnelParams = useWorkspaceStore((state) => state.workspace.funnelParams);
  const { total, affordable, maxCpc, cpc } = summarizeCpc(rows, cpcParams, funnelParams);
  const limit = formatThreshold(CVR_BANDS.watch);

  return (
    <InfoRibbon
      label="CPC 概览"
      items={[
        {
          label: '买得起的流量',
          value: `${affordable} / ${total}`,
          detail: `所需转化率不超过 ${limit}`,
        },
        {
          label: '可承受的最高 CPC',
          value: formatUsd(maxCpc),
          detail: `按 ${limit} 转化率推算`,
        },
        { label: 'CPC 最低', value: formatUsd(cpc.min?.value ?? NaN), detail: cpc.min?.name },
        { label: 'CPC 最高', value: formatUsd(cpc.max?.value ?? NaN), detail: cpc.max?.name },
      ]}
    />
  );
}

function CpcParamsPanel() {
  const cpcParams = useWorkspaceStore((state) => state.workspace.cpcParams);
  const funnelParams = useWorkspaceStore((state) => state.workspace.funnelParams);
  const setCpcParams = useWorkspaceStore((state) => state.setCpcParams);
  const { beCpa, targetCpa } = calcUnitEconomics(funnelParams, cpcParams);
  const aovId = useId();
  const tierId = useId();

  return (
    <Sheet title="测算对象" description="其余参数沿用「漏斗推演」里的设置。">
      <SheetBody>
        <dl className={layout.paramGrid}>
          <div className={paramStyles.param}>
            <label htmlFor={aovId}>客单价</label>
            <NumberField
              id={aovId}
              prefix="$"
              step={0.5}
              value={cpcParams.aov}
              onChange={(raw) => setCpcParams({ aov: parseNumber(raw) })}
            />
          </div>
          <div className={paramStyles.param}>
            <label htmlFor={tierId}>成本档位</label>
            <TierSelect
              id={tierId}
              value={cpcParams.tier}
              onChange={(tier) => setCpcParams({ tier })}
            />
          </div>
          <div className={layout.computed}>
            <dt>保本 CPA</dt>
            <dd>{formatUsd(beCpa)}</dd>
          </div>
          <div className={layout.computed}>
            <dt>目标 CPA ({funnelParams.targetMargin}% 净利)</dt>
            <dd>{formatUsd(targetCpa)}</dd>
          </div>
        </dl>
      </SheetBody>
    </Sheet>
  );
}

function CpcSensitivityTable() {
  const rows = useWorkspaceStore((state) => state.workspace.cpcRows);
  const cpcParams = useWorkspaceStore((state) => state.workspace.cpcParams);
  const funnelParams = useWorkspaceStore((state) => state.workspace.funnelParams);
  const { addRow, updateRow, removeRow } = useWorkspaceStore.getState();
  const pagination = usePagination(rows, PAGE_SIZE.cpcRows);

  return (
    <Sheet
      title="不同 CPC 下的转化门槛"
      description="同一个客单价，流量越贵，网站转化率要做到越高才能盈利。"
      actions={
        <Button
          variant="primary"
          icon="plus"
          onClick={() => {
            addRow('cpcRows');
            pagination.showNewRow();
          }}
        >
          新增流量档位
        </Button>
      }
    >
      <DataTable label="不同 CPC 下的转化门槛">
        <thead>
          <tr>
            <th className={t.left}>市场 / 流量档位</th>
            <th className={t.center}>CPC ($)</th>
            <th>千展 CPM</th>
            <th className={t.divider}>
              允许点击数
              <small>保本</small>
            </th>
            <th>
              允许点击数
              <small>盈利</small>
            </th>
            <th className={t.divider}>
              所需转化率
              <small>保本</small>
            </th>
            <th>
              所需转化率
              <small>盈利</small>
            </th>
            <th className={t.track}>
              <LineTrackHead start="易" lineLabel={formatThreshold(CVR_BANDS.watch)} end="难" />
            </th>
            <th>
              所需加购率
              <small>盈利</small>
            </th>
            <th>
              所需结账率
              <small>盈利</small>
            </th>
            <th className={t.left}>可行性判定</th>
            <th aria-label="操作" />
          </tr>
        </thead>
        <tbody>
          {pagination.rows.map((row) => {
            const m = calcCpcSensitivity(funnelParams, cpcParams, row);
            const name = row.label || '未命名档位';
            return (
              <tr key={row.id}>
                <td>
                  <TextField
                    className={t.wideNameCol}
                    label="市场或流量档位"
                    value={row.label}
                    onChange={(label) => updateRow('cpcRows', row.id, { label })}
                  />
                </td>
                <td className={t.fieldCol}>
                  <NumberField
                    label={`${name} CPC`}
                    step={0.05}
                    value={row.cpc}
                    onChange={(raw) => updateRow('cpcRows', row.id, { cpc: parseNumber(raw) })}
                  />
                </td>
                <td className={t.muted}>{formatUsd(m.cpm)}</td>
                <td className={t.divider}>{formatNumber(m.beClicks)}</td>
                <td>{formatNumber(m.targetClicks)}</td>
                <td className={t.divider}>{formatPercent(m.beCvr)}</td>
                <td className={t[getCvrTone(m.targetCvr)]}>{formatPercent(m.targetCvr)}</td>
                <td className={t.track}>
                  <LineTrack
                    value={m.targetCvr}
                    safe={CVR_BANDS.good}
                    limit={CVR_BANDS.watch}
                    tone={getCvrTone(m.targetCvr)}
                    description={`盈利所需转化率 ${formatPercent(m.targetCvr)}，${formatThreshold(CVR_BANDS.good)} 以内易跑赢，超过 ${formatThreshold(CVR_BANDS.watch)} 压力大`}
                  />
                </td>
                <td>{formatPercent(m.targetAtcRate)}</td>
                <td>{formatPercent(m.targetIcRate)}</td>
                <td className={t.left}>
                  <VerdictBadge tone={m.feasibility.tone}>{m.feasibility.text}</VerdictBadge>
                </td>
                <td>
                  <RemoveButton
                    label={name}
                    disabled={rows.length <= 1}
                    onClick={() => removeRow('cpcRows', row.id)}
                  />
                </td>
              </tr>
            );
          })}
        </tbody>
      </DataTable>
      <Pager label="不同 CPC 下的转化门槛" pagination={pagination} />
    </Sheet>
  );
}
