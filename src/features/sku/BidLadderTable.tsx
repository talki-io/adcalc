import { BID_CAP_TIERS, COST_CAP_TIERS } from '@/config/thresholds';
import { calcBidLadder, calcSkuMetrics } from '@/domain/sku';
import { formatBid, formatUsd } from '@/shared/lib/format';
import type { Pagination } from '@/shared/lib/usePagination';
import { DataTable, tableStyles as t } from '@/shared/ui/DataTable';
import { Pager } from '@/shared/ui/Pager';
import { Sheet, SheetNote } from '@/shared/ui/Sheet';
import { cx } from '@/shared/ui/cx';
import { useWorkspaceStore } from '@/store/workspaceStore';
import type { SkuRow, WithId } from '@/types/workspace';

const [steady, volume] = COST_CAP_TIERS;

export function BidLadderTable({ pagination }: { pagination: Pagination<WithId<SkuRow>> }) {
  const params = useWorkspaceStore((state) => state.workspace.skuParams);

  return (
    <Sheet
      title="Meta 竞价阶梯"
      description="按保本 CPA 的倍数生成 Cost Cap 与 Bid Cap 出价建议，精确到 $0.10，随上方 SKU 自动更新。"
    >
      <DataTable label="Meta 竞价阶梯">
        <thead>
          <tr>
            <th className={t.left} rowSpan={2}>
              产品名称 / SKU
            </th>
            <th rowSpan={2}>售价</th>
            <th rowSpan={2}>保本 CPA</th>
            <th rowSpan={2}>
              目标 CPA
              <small>{params.targetMargin}% 净利</small>
            </th>
            <th className={cx(t.center, t.divider)} colSpan={COST_CAP_TIERS.length}>
              Cost Cap · 控制平均成交成本
            </th>
            <th className={cx(t.center, t.divider)} colSpan={BID_CAP_TIERS.length}>
              Bid Cap · 限制单次竞价上限
            </th>
          </tr>
          <tr>
            {[COST_CAP_TIERS, BID_CAP_TIERS].map((tiers) =>
              tiers.map((tier, index) => (
                <th key={tier.key} className={cx(index === 0 && t.divider)}>
                  {index + 1} 档 {tier.name}
                  <small>{tier.multiplier.toFixed(2)}x</small>
                </th>
              )),
            )}
          </tr>
        </thead>
        <tbody>
          {pagination.rows.map((row) => {
            const m = calcSkuMetrics(row, params);
            const { costCap, bidCap } = calcBidLadder(m.becpa);
            return (
              <tr key={row.id}>
                <td className={cx(t.left, t.strong)}>{row.name || '—'}</td>
                <td>{formatUsd(row.price)}</td>
                <td className={t.strong}>{formatUsd(m.becpa)}</td>
                <td className={t.good}>{formatUsd(m.targetCpa)}</td>
                {costCap.map((tier, index) => (
                  <td key={tier.key} className={cx(t[tier.tone], index === 0 && t.divider)}>
                    {formatBid(tier.bid)}
                  </td>
                ))}
                {bidCap.map((tier, index) => (
                  <td key={tier.key} className={cx(index === 0 && t.divider)}>
                    {formatBid(tier.bid)}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </DataTable>
      <Pager label="Meta 竞价阶梯" pagination={pagination} />
      <SheetNote>
        Cost Cap 1 档 ({steady.multiplier.toFixed(2)}x)
        最稳妥，成交的订单基本都有利润；旺季或新广告组花不出预算时，可以升到 2 档 (
        {volume.multiplier.toFixed(2)}x)，并留意零加购止损线。
      </SheetNote>
    </Sheet>
  );
}
