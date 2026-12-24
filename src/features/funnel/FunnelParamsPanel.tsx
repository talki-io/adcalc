import { FUNNEL_PARAM_FIELDS } from '@/config/params';
import { deriveFunnel } from '@/domain/funnel';
import { formatNumber, formatUsd } from '@/shared/lib/format';
import { InfoRibbon } from '@/shared/ui/InfoRibbon';
import { ParamInput } from '@/shared/ui/ParamInput';
import { Sheet, SheetBody } from '@/shared/ui/Sheet';
import { useWorkspaceStore } from '@/store/workspaceStore';
import type { FunnelParams } from '@/types/workspace';
import styles from './funnel.module.css';

export function FunnelParamsPanel() {
  const params = useWorkspaceStore((state) => state.workspace.funnelParams);
  const setFunnelParam = useWorkspaceStore((state) => state.setFunnelParam);
  const derived = deriveFunnel(params);

  const inputs = (keys: readonly (keyof FunnelParams)[]) =>
    keys.map((key) => (
      <ParamInput
        key={key}
        field={FUNNEL_PARAM_FIELDS[key]}
        value={params[key]}
        onChange={(raw) => setFunnelParam(key, raw)}
      />
    ));

  return (
    <Sheet title="基础参数与漏斗假设" description="漏斗推演、CPC 敏感度和盯盘诊断都使用这组参数。">
      <SheetBody>
        <div className={styles.groups}>
          <fieldset className={styles.group}>
            <legend>财务</legend>
            <div className={styles.fields}>{inputs(['fx', 'payFeeRate', 'targetMargin'])}</div>
          </fieldset>

          <fieldset className={styles.group}>
            <legend>货本与国际运费</legend>
            <div className={styles.fields}>
              {inputs(['cost1Rmb', 'ship1Rmb'])}
              <div className={styles.result}>
                <span>单件折合美元</span>
                <output>{formatUsd(derived.cost1Usd)}</output>
              </div>
            </div>
            <div className={styles.fields}>
              {inputs(['cost2Rmb', 'ship2Rmb'])}
              <div className={styles.result}>
                <span>两件折合美元</span>
                <output>{formatUsd(derived.cost2Usd)}</output>
              </div>
            </div>
          </fieldset>

          <fieldset className={styles.group}>
            <legend>转化漏斗与流量基准</legend>
            <div className={styles.fields}>{inputs(['atcToIc', 'icToPur'])}</div>
            <div className={styles.fields}>{inputs(['baseCpc', 'baseCtr', 'baseFreq'])}</div>
          </fieldset>
        </div>

        <InfoRibbon
          label="按当前参数折算"
          variant="inset"
          items={[
            { label: '基准千展 CPM', value: formatUsd(derived.baseCpm) },
            { label: '每千次覆盖', value: formatUsd(derived.baseReachCost) },
            { label: '每出 1 单需加购', value: `${formatNumber(derived.atcPerOrder)} 次` },
            { label: '每出 1 单需结账', value: `${formatNumber(derived.icPerOrder)} 次` },
          ]}
        />
      </SheetBody>
    </Sheet>
  );
}
