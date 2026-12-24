import { Fragment, useLayoutEffect, useRef, type ReactNode } from 'react';
import { CVR_BANDS } from '@/config/thresholds';
import { calcUnitEconomics, type UnitEconomics } from '@/domain/funnel';
import { formatThreshold } from '@/shared/lib/format';
import { parseNumber } from '@/shared/lib/number';
import { Button, RemoveButton } from '@/shared/ui/Button';
import { cx } from '@/shared/ui/cx';
import { DataTable, tableStyles as t } from '@/shared/ui/DataTable';
import { NumberField, TextField, TierSelect } from '@/shared/ui/fields';
import { Sheet } from '@/shared/ui/Sheet';
import { useToastStore } from '@/store/toastStore';
import { useWorkspaceStore } from '@/store/workspaceStore';
import type { Scenario, WithId } from '@/types/workspace';
import styles from './funnel.module.css';
import { SCENARIO_METRIC_GROUPS } from './scenarioMetrics';

const GOOD_CVR = formatThreshold(CVR_BANDS.good);
const WATCH_CVR = formatThreshold(CVR_BANDS.watch);

interface Column {
  scenario: WithId<Scenario>;
  metrics: UnitEconomics;
}

/** 每列一个定价方案、每行一个指标，便于横向比较 */
export function ScenarioMatrix() {
  const scenarios = useWorkspaceStore((state) => state.workspace.scenarios);
  const params = useWorkspaceStore((state) => state.workspace.funnelParams);
  const showToast = useToastStore((state) => state.show);
  const { addRow, updateRow, removeRow, setScenarioCpc, setScenarioCpm, resetScenarioTraffic } =
    useWorkspaceStore.getState();

  // 新方案排在最后一列，可能在可视范围外，等它渲染出来后滚到最右侧
  const scroller = useRef<HTMLDivElement>(null);
  const revealNewColumn = useRef(false);
  useLayoutEffect(() => {
    if (!revealNewColumn.current || !scroller.current) return;
    revealNewColumn.current = false;
    scroller.current.scrollLeft = scroller.current.scrollWidth;
  }, [scenarios.length]);

  const columns: Column[] = scenarios.map((scenario) => ({
    scenario,
    metrics: calcUnitEconomics(params, scenario),
  }));

  const inputRow = (label: string, render: (column: Column) => ReactNode) => (
    <tr>
      <th scope="row">{label}</th>
      {columns.map((column) => (
        <td key={column.scenario.id}>
          <div className={styles.control}>{render(column)}</div>
        </td>
      ))}
    </tr>
  );

  return (
    <Sheet
      title="定价方案对比"
      description={`千展与 CPC 改任意一个，另一个会按基准 CTR 和频次自动换算。盈利所需转化率：${GOOD_CVR} 以内易跑赢，${GOOD_CVR}–${WATCH_CVR} 为常规，超过 ${WATCH_CVR} 压力大。`}
      actions={
        <>
          <Button
            onClick={() => {
              resetScenarioTraffic();
              showToast('全部方案已改用基准 CPC 与千展');
            }}
          >
            全部改用基准 CPC
          </Button>
          <Button
            variant="primary"
            icon="plus"
            onClick={() => {
              revealNewColumn.current = true;
              addRow('scenarios');
            }}
          >
            新增方案
          </Button>
        </>
      }
    >
      <DataTable ref={scroller} label="定价方案对比" className={styles.matrix}>
        <thead>
          <tr>
            <th className={t.left}>指标</th>
            {columns.map(({ scenario }) => (
              <th key={scenario.id} scope="col">
                <div className={styles.scenarioHead}>
                  <TextField
                    label="方案名称"
                    value={scenario.name}
                    onChange={(name) => updateRow('scenarios', scenario.id, { name })}
                  />
                  <RemoveButton
                    label={scenario.name || '未命名方案'}
                    disabled={scenarios.length <= 1}
                    onClick={() => removeRow('scenarios', scenario.id)}
                  />
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {inputRow('成本档位', ({ scenario }) => (
            <TierSelect
              label={`${scenario.name} 成本档位`}
              value={scenario.tier}
              onChange={(tier) => updateRow('scenarios', scenario.id, { tier })}
            />
          ))}
          {inputRow('客单价 (AOV)', ({ scenario }) => (
            <NumberField
              label={`${scenario.name} 客单价`}
              prefix="$"
              step={0.5}
              value={scenario.aov}
              onChange={(raw) => updateRow('scenarios', scenario.id, { aov: parseNumber(raw) })}
            />
          ))}
          {inputRow('千展 (CPM)', ({ scenario, metrics }) => (
            <NumberField
              label={`${scenario.name} 千展`}
              prefix="$"
              step={1}
              value={metrics.cpm.toFixed(2)}
              onChange={(raw) => setScenarioCpm(scenario.id, raw)}
            />
          ))}
          {inputRow('单次点击 (CPC)', ({ scenario, metrics }) => (
            <NumberField
              label={`${scenario.name} CPC`}
              prefix="$"
              step={0.05}
              value={metrics.cpc.toFixed(2)}
              onChange={(raw) => setScenarioCpc(scenario.id, raw)}
            />
          ))}
          {SCENARIO_METRIC_GROUPS.map((group) => (
            <Fragment key={group.title}>
              <tr>
                <th scope="rowgroup">{group.title}</th>
                <td className={styles.groupHint} colSpan={columns.length}>
                  {group.hint}
                </td>
              </tr>
              {group.rows.map((metric) => (
                <tr key={metric.label}>
                  <th scope="row">{metric.label}</th>
                  {columns.map(({ scenario, metrics }) => (
                    <td
                      key={scenario.id}
                      className={cx(
                        metric.emphasis && t.strong,
                        metric.tone && t[metric.tone(metrics)],
                      )}
                    >
                      {metric.value(metrics)}
                    </td>
                  ))}
                </tr>
              ))}
            </Fragment>
          ))}
        </tbody>
      </DataTable>
    </Sheet>
  );
}
