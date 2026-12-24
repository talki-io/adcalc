import { calcSkuMetrics, getCpaTone } from '@/domain/sku';
import { formatPercent, formatRoas, formatUsd } from '@/shared/lib/format';
import { parseNumber } from '@/shared/lib/number';
import type { Pagination } from '@/shared/lib/usePagination';
import { Button, RemoveButton } from '@/shared/ui/Button';
import { DataTable, tableStyles as t } from '@/shared/ui/DataTable';
import { NumberField, TextField } from '@/shared/ui/fields';
import { LineTrack, LineTrackHead } from '@/shared/ui/LineTrack';
import { Pager } from '@/shared/ui/Pager';
import { Sheet } from '@/shared/ui/Sheet';
import { useWorkspaceStore } from '@/store/workspaceStore';
import type { SkuRow, WithId } from '@/types/workspace';

export function SkuTable({ pagination }: { pagination: Pagination<WithId<SkuRow>> }) {
  const addRow = useWorkspaceStore((state) => state.addRow);

  return (
    <Sheet
      title="SKU 利润与保本 CPA"
      description="手续费 = 售价 × 费率 + 固定手续费；保本 CPA (BECPA) = 售价 − 成本 − 物流 − 手续费；保本 ROAS = 售价 ÷ 保本 CPA。"
      actions={
        <Button
          variant="primary"
          icon="plus"
          onClick={() => {
            addRow('skuRows');
            pagination.showNewRow();
          }}
        >
          新增 SKU
        </Button>
      }
    >
      <DataTable label="SKU 利润与保本 CPA">
        <thead>
          <tr>
            <th className={t.left}>产品名称 / SKU</th>
            <th className={t.center}>售价 ($)</th>
            <th className={t.center}>成本 (¥)</th>
            <th className={t.center}>物流 (¥)</th>
            <th className={t.center}>实际 CPA ($)</th>
            <th className={t.divider}>支付手续费</th>
            <th>保本 CPA</th>
            <th>单笔利润</th>
            <th>毛利率</th>
            <th>保本 ROAS</th>
            <th>实际 ROAS</th>
            <th className={t.track}>
              <LineTrackHead lineLabel="保本线" />
            </th>
            <th aria-label="操作" />
          </tr>
        </thead>
        <tbody>
          {pagination.rows.map((row) => (
            <SkuTableRow key={row.id} row={row} removable={pagination.total > 1} />
          ))}
        </tbody>
      </DataTable>
      <Pager label="SKU 利润与保本 CPA" pagination={pagination} />
    </Sheet>
  );
}

function SkuTableRow({ row, removable }: { row: WithId<SkuRow>; removable: boolean }) {
  const params = useWorkspaceStore((state) => state.workspace.skuParams);
  const updateRow = useWorkspaceStore((state) => state.updateRow);
  const removeRow = useWorkspaceStore((state) => state.removeRow);

  const m = calcSkuMetrics(row, params);
  const name = row.name || '未命名 SKU';
  const setNumber = (key: 'price' | 'costRmb' | 'shipRmb' | 'actualCpa') => (raw: string) =>
    updateRow('skuRows', row.id, { [key]: parseNumber(raw) });

  return (
    <tr>
      <td>
        <TextField
          className={t.nameCol}
          label="产品名称"
          value={row.name}
          onChange={(value) => updateRow('skuRows', row.id, { name: value })}
        />
      </td>
      <td className={t.fieldCol}>
        <NumberField
          label={`${name} 售价`}
          step={0.5}
          value={row.price}
          onChange={setNumber('price')}
        />
      </td>
      <td className={t.fieldCol}>
        <span className={t.stack}>
          <NumberField
            label={`${name} 成本`}
            step={1}
            value={row.costRmb}
            onChange={setNumber('costRmb')}
          />
          <small>{formatUsd(m.costUsd)}</small>
        </span>
      </td>
      <td className={t.fieldCol}>
        <span className={t.stack}>
          <NumberField
            label={`${name} 物流`}
            step={1}
            value={row.shipRmb}
            onChange={setNumber('shipRmb')}
          />
          <small>{formatUsd(m.shipUsd)}</small>
        </span>
      </td>
      <td className={t.fieldCol}>
        <NumberField
          label={`${name} 实际 CPA`}
          step={0.5}
          value={row.actualCpa}
          onChange={setNumber('actualCpa')}
        />
      </td>
      <td className={t.divider}>{formatUsd(m.spFee)}</td>
      <td className={t.strong}>{formatUsd(m.becpa)}</td>
      <td className={m.profit >= 0 ? t.good : t.bad}>{formatUsd(m.profit)}</td>
      <td className={t.strong}>{formatPercent(m.margin)}</td>
      <td className={t.strong}>{formatRoas(m.beRoas)}</td>
      <td>{formatRoas(m.roas)}</td>
      <td className={t.track}>
        <LineTrack
          value={row.actualCpa}
          safe={m.targetCpa}
          limit={m.becpa}
          tone={getCpaTone(row.actualCpa, m)}
          description={`实际 CPA ${formatUsd(row.actualCpa)}，目标 CPA ${formatUsd(m.targetCpa)}，保本 CPA ${formatUsd(m.becpa)}`}
        />
      </td>
      <td>
        <RemoveButton
          label={name}
          disabled={!removable}
          onClick={() => removeRow('skuRows', row.id)}
        />
      </td>
    </tr>
  );
}
