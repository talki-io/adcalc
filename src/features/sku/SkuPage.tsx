import { PAGE_SIZE } from '@/config/app';
import { SKU_PARAM_FIELDS } from '@/config/params';
import { usePagination } from '@/shared/lib/usePagination';
import { ParamInput } from '@/shared/ui/ParamInput';
import { Sheet, SheetBody } from '@/shared/ui/Sheet';
import layout from '@/shared/ui/layout.module.css';
import { useWorkspaceStore } from '@/store/workspaceStore';
import type { SkuParams } from '@/types/workspace';
import { BidLadderTable } from './BidLadderTable';
import { SkuOverview } from './SkuOverview';
import { SkuTable } from './SkuTable';

const FIELD_ORDER: readonly (keyof SkuParams)[] = ['feeRate', 'fixedFee', 'fx', 'targetMargin'];

export function SkuPage() {
  const params = useWorkspaceStore((state) => state.workspace.skuParams);
  const setSkuParam = useWorkspaceStore((state) => state.setSkuParam);
  const rows = useWorkspaceStore((state) => state.workspace.skuRows);
  // 两张表共用分页，翻页后上下仍是同一批 SKU
  const pagination = usePagination(rows, PAGE_SIZE.skuRows);

  return (
    <>
      <SkuOverview />
      <Sheet title="核算参数" description="对下面所有 SKU 生效。">
        <SheetBody>
          <div className={layout.paramGrid}>
            {FIELD_ORDER.map((key) => (
              <ParamInput
                key={key}
                field={SKU_PARAM_FIELDS[key]}
                value={params[key]}
                onChange={(raw) => setSkuParam(key, raw)}
              />
            ))}
          </div>
        </SheetBody>
      </Sheet>
      <SkuTable pagination={pagination} />
      <BidLadderTable pagination={pagination} />
    </>
  );
}
