import { useId } from 'react';
import { PAGE_SIZE } from '@/config/app';
import { calcAdsetCosts, diagnoseAdset } from '@/domain/diagnosis';
import { calcUnitEconomics, type UnitEconomics } from '@/domain/funnel';
import { summarizeAdsets } from '@/domain/overview';
import { formatUsd } from '@/shared/lib/format';
import { parseNumber } from '@/shared/lib/number';
import { usePagination } from '@/shared/lib/usePagination';
import { Button, RemoveButton } from '@/shared/ui/Button';
import { cx } from '@/shared/ui/cx';
import { DataTable, tableStyles as t } from '@/shared/ui/DataTable';
import { NumberField, Select, TextField } from '@/shared/ui/fields';
import { InfoRibbon } from '@/shared/ui/InfoRibbon';
import { LineTrack, LineTrackHead } from '@/shared/ui/LineTrack';
import { Pager } from '@/shared/ui/Pager';
import { Sheet } from '@/shared/ui/Sheet';
import { VerdictBadge } from '@/shared/ui/VerdictBadge';
import { useWorkspaceStore } from '@/store/workspaceStore';
import styles from './diagnosis.module.css';
import { buildDiagnosisRules } from './diagnosisRules';

export function DiagnosisPage() {
  const scenarios = useWorkspaceStore((state) => state.workspace.scenarios);
  const index = useWorkspaceStore((state) => state.workspace.diagRefIndex);
  const params = useWorkspaceStore((state) => state.workspace.funnelParams);
  const setReference = useWorkspaceStore((state) => state.setDiagnosisReference);
  const selectId = useId();

  const reference = scenarios[index] ?? scenarios[0];
  if (!reference) return null;
  const metrics = calcUnitEconomics(params, reference);

  return (
    <>
      <div className={styles.reference}>
        <label htmlFor={selectId}>对照方案</label>
        <Select
          className={styles.select}
          id={selectId}
          value={index}
          onChange={(event) => setReference(Number(event.target.value))}
        >
          {scenarios.map((scenario, position) => (
            <option key={scenario.id} value={position}>
              {scenario.name} (AOV ${scenario.aov})
            </option>
          ))}
        </Select>
        <span>下面的盈利线与保本线都按这个方案计算。</span>
      </div>
      <AdsetOverview reference={metrics} />
      <AdsetTable reference={metrics} />
      <RulesTable reference={metrics} targetMargin={params.targetMargin} />
    </>
  );
}

function AdsetOverview({ reference }: { reference: UnitEconomics }) {
  const rows = useWorkspaceStore((state) => state.workspace.diagAdsets);
  const { total, spend, clicks, atc, cpc, costPerAtc, count } = summarizeAdsets(rows, reference);

  return (
    <InfoRibbon
      label="广告组概览"
      items={[
        { label: '总花费', value: formatUsd(spend), detail: `${total} 个广告组` },
        {
          label: '整体 CPC',
          value: clicks > 0 ? formatUsd(cpc) : '—',
          detail: `${clicks} 次链接点击`,
        },
        {
          label: '整体单次加购',
          value: atc > 0 ? formatUsd(costPerAtc) : '—',
          detail: `${atc} 次加购 · 保本上限 ${formatUsd(reference.beAtcMax)}`,
        },
        {
          label: '需要处理',
          value: `${count.bad} 组`,
          detail: `可继续跑 ${count.good} · 再观察 ${count.watch}`,
          tone: count.bad > 0 ? 'bad' : 'good',
        },
      ]}
    />
  );
}

function AdsetTable({ reference }: { reference: UnitEconomics }) {
  const rows = useWorkspaceStore((state) => state.workspace.diagAdsets);
  const { addRow, updateRow, removeRow } = useWorkspaceStore.getState();
  const pagination = usePagination(rows, PAGE_SIZE.diagAdsets);

  return (
    <Sheet
      title="广告组实测诊断"
      description="从 Meta 后台抄入三个数，就能看到该继续跑、再观察还是关停。"
      actions={
        <Button
          variant="primary"
          icon="plus"
          onClick={() => {
            addRow('diagAdsets');
            pagination.showNewRow();
          }}
        >
          新增广告组
        </Button>
      }
    >
      <DataTable label="广告组实测诊断">
        <thead>
          <tr>
            <th className={t.left}>广告组名称 / 日期</th>
            <th className={t.center}>已花费 ($)</th>
            <th className={t.center}>链接点击量</th>
            <th className={t.center}>加购数 (ATC)</th>
            <th className={t.divider}>实测 CPC</th>
            <th>实测单次加购</th>
            <th className={t.track}>
              <LineTrackHead lineLabel="保本线" />
            </th>
            <th className={t.left}>诊断结论</th>
            <th aria-label="操作" />
          </tr>
        </thead>
        <tbody>
          {pagination.rows.map((row) => {
            const { cpc, costPerAtc } = calcAdsetCosts(row);
            const verdict = diagnoseAdset(row, reference);
            const name = row.name || '未命名广告组';
            const setNumber = (key: 'spend' | 'clicks' | 'atc') => (raw: string) =>
              updateRow('diagAdsets', row.id, { [key]: parseNumber(raw) });
            return (
              <tr key={row.id}>
                <td>
                  <TextField
                    className={t.wideNameCol}
                    label="广告组名称"
                    value={row.name}
                    onChange={(value) => updateRow('diagAdsets', row.id, { name: value })}
                  />
                </td>
                <td className={t.fieldCol}>
                  <NumberField
                    label={`${name} 已花费`}
                    step={0.5}
                    value={row.spend}
                    onChange={setNumber('spend')}
                  />
                </td>
                <td className={t.fieldCol}>
                  <NumberField
                    label={`${name} 链接点击量`}
                    step={1}
                    value={row.clicks}
                    onChange={setNumber('clicks')}
                  />
                </td>
                <td className={t.fieldCol}>
                  <NumberField
                    label={`${name} 加购数`}
                    step={1}
                    value={row.atc}
                    onChange={setNumber('atc')}
                  />
                </td>
                <td className={cx(t.strong, t.divider)}>{formatUsd(cpc)}</td>
                <td className={t.strong}>{formatUsd(costPerAtc)}</td>
                <td className={t.track}>
                  <LineTrack
                    value={costPerAtc}
                    safe={reference.profitAtcMax}
                    limit={reference.beAtcMax}
                    tone={verdict.tone}
                    description={
                      row.atc > 0
                        ? `单次加购 ${formatUsd(costPerAtc)}，盈利上限 ${formatUsd(reference.profitAtcMax)}，保本上限 ${formatUsd(reference.beAtcMax)}`
                        : '还没有加购，暂无单次加购成本'
                    }
                  />
                </td>
                <td className={t.left}>
                  <VerdictBadge tone={verdict.tone}>{verdict.text}</VerdictBadge>
                </td>
                <td>
                  <RemoveButton
                    label={name}
                    disabled={rows.length <= 1}
                    onClick={() => removeRow('diagAdsets', row.id)}
                  />
                </td>
              </tr>
            );
          })}
        </tbody>
      </DataTable>
      <Pager label="广告组实测诊断" pagination={pagination} />
    </Sheet>
  );
}

function RulesTable({
  reference,
  targetMargin,
}: {
  reference: UnitEconomics;
  targetMargin: number;
}) {
  return (
    <Sheet title="盯盘铁律" description="每个指标该压在哪条线内，越线后先做什么。">
      <DataTable label="盯盘铁律">
        <thead>
          <tr>
            <th className={t.left}>监控指标</th>
            <th>健康盈利线</th>
            <th>保本 / 预警线</th>
            <th className={t.left}>原因与执行动作</th>
          </tr>
        </thead>
        <tbody>
          {buildDiagnosisRules(reference, targetMargin).map((rule) => (
            <tr key={rule.metric}>
              <td className={cx(t.left, t.strong)}>{rule.metric}</td>
              <td className={t.good}>{formatUsd(rule.healthy)}</td>
              <td className={t.bad}>{formatUsd(rule.warning)}</td>
              <td className={t.wrap}>{rule.action}</td>
            </tr>
          ))}
        </tbody>
      </DataTable>
    </Sheet>
  );
}
