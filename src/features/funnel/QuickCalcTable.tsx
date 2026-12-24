import { PAGE_SIZE } from '@/config/app';
import { calcUnitEconomics, getCvrTone } from '@/domain/funnel';
import { formatPercent, formatUsd } from '@/shared/lib/format';
import { parseNumber } from '@/shared/lib/number';
import { usePagination } from '@/shared/lib/usePagination';
import { Button, RemoveButton } from '@/shared/ui/Button';
import { DataTable, tableStyles as t } from '@/shared/ui/DataTable';
import { NumberField, TierSelect } from '@/shared/ui/fields';
import { Pager } from '@/shared/ui/Pager';
import { Sheet, SheetNote } from '@/shared/ui/Sheet';
import { useWorkspaceStore } from '@/store/workspaceStore';

export function QuickCalcTable() {
  const rows = useWorkspaceStore((state) => state.workspace.quickRows);
  const params = useWorkspaceStore((state) => state.workspace.funnelParams);
  const { addRow, updateRow, removeRow } = useWorkspaceStore.getState();
  const pagination = usePagination(rows, PAGE_SIZE.quickRows);

  return (
    <Sheet
      title="单品快速测算"
      description="填客单价与 CPC，立刻得到保本线与加购上限。"
      actions={
        <Button
          variant="primary"
          icon="plus"
          onClick={() => {
            addRow('quickRows');
            pagination.showNewRow();
          }}
        >
          新增一行
        </Button>
      }
    >
      <DataTable label="单品快速测算">
        <thead>
          <tr>
            <th className={t.center}>客单价 ($)</th>
            <th className={t.center}>成本档位</th>
            <th className={t.center}>CPC ($)</th>
            <th>千展 CPM</th>
            <th>保本 CPA</th>
            <th>目标 CPA</th>
            <th>
              盈利所需
              <br />
              转化率
            </th>
            <th>
              盈利加购
              <br />
              上限
            </th>
            <th aria-label="操作" />
          </tr>
        </thead>
        <tbody>
          {pagination.rows.map((row, index) => {
            const m = calcUnitEconomics(params, row);
            const name = `第 ${pagination.offset + index + 1} 行`;
            return (
              <tr key={row.id}>
                <td className={t.fieldCol}>
                  <NumberField
                    label={`${name} 客单价`}
                    step={1}
                    value={row.aov}
                    onChange={(raw) => updateRow('quickRows', row.id, { aov: parseNumber(raw) })}
                  />
                </td>
                <td className={t.fieldCol}>
                  <TierSelect
                    label={`${name} 成本档位`}
                    value={row.tier}
                    onChange={(tier) => updateRow('quickRows', row.id, { tier })}
                  />
                </td>
                <td className={t.fieldCol}>
                  <NumberField
                    label={`${name} CPC`}
                    step={0.05}
                    value={row.cpc}
                    onChange={(raw) => updateRow('quickRows', row.id, { cpc: parseNumber(raw) })}
                  />
                </td>
                <td className={t.muted}>{formatUsd(m.cpm)}</td>
                <td className={t.strong}>{formatUsd(m.beCpa)}</td>
                <td className={t.strong}>{formatUsd(m.targetCpa)}</td>
                <td className={t[getCvrTone(m.profitReqCvr)]}>{formatPercent(m.profitReqCvr)}</td>
                <td className={t.strong}>{formatUsd(m.profitAtcMax)}</td>
                <td>
                  <RemoveButton
                    label={name}
                    disabled={rows.length <= 1}
                    onClick={() => removeRow('quickRows', row.id)}
                  />
                </td>
              </tr>
            );
          })}
        </tbody>
      </DataTable>
      <Pager label="单品快速测算" pagination={pagination} />
      <SheetNote>
        成本档位使用基础参数里折算好的单件 / 两件美元成本。千展按基准 CTR 与频次折算：CPM = CPC ×
        CTR × 1000 ÷ 频次。
      </SheetNote>
    </Sheet>
  );
}
