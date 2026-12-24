import { create } from 'zustand';
import { DEFAULT_WORKSPACE, NEW_ROW } from '@/config/defaults';
import { FUNNEL_PARAM_FIELDS, SKU_PARAM_FIELDS } from '@/config/params';
import { cpmToCpc, deriveFunnel } from '@/domain/funnel';
import { workspaceRepository } from '@/services/storage/workspaceRepository';
import { parseNumber } from '@/shared/lib/number';
import { dehydrate, hydrate, withId } from '@/store/rows';
import type {
  CpcParams,
  FunnelParams,
  RowCollection,
  SkuParams,
  Workspace,
  WorkspaceData,
} from '@/types/workspace';

interface WorkspaceState {
  workspace: Workspace;
  /** 最近一次写入本地存储是否成功 */
  saved: boolean;

  setSkuParam: (key: keyof SkuParams, raw: string) => void;
  setFunnelParam: (key: keyof FunnelParams, raw: string) => void;
  setCpcParams: (patch: Partial<CpcParams>) => void;

  addRow: (collection: RowCollection) => void;
  updateRow: <K extends RowCollection>(
    collection: K,
    id: string,
    patch: Partial<WorkspaceData[K][number]>,
  ) => void;
  /** 每张表至少保留一行，只剩一行时不做任何事 */
  removeRow: (collection: RowCollection, id: string) => void;

  setScenarioCpc: (id: string, raw: string) => void;
  /** 按基准 CTR 与频次反算为 CPC 后保存 */
  setScenarioCpm: (id: string, raw: string) => void;
  resetScenarioTraffic: () => void;
  setDiagnosisReference: (index: number) => void;

  replaceAll: (data: WorkspaceData) => void;
  resetAll: () => void;
}

export const useWorkspaceStore = create<WorkspaceState>()((set, get) => {
  const commit = (patch: Partial<Workspace>) => {
    const workspace = { ...get().workspace, ...patch };
    set({ workspace, saved: workspaceRepository.save(dehydrate(workspace)) });
  };

  const updateRow: WorkspaceState['updateRow'] = (collection, id, patch) => {
    const rows = get().workspace[collection].map((row) =>
      row.id === id ? { ...row, ...patch } : row,
    );
    commit({ [collection]: rows });
  };

  return {
    workspace: hydrate(workspaceRepository.load() ?? structuredClone(DEFAULT_WORKSPACE)),
    saved: true,

    setSkuParam: (key, raw) =>
      commit({
        skuParams: { ...get().workspace.skuParams, [key]: parseNumber(raw, SKU_PARAM_FIELDS[key]) },
      }),

    setFunnelParam: (key, raw) =>
      commit({
        funnelParams: {
          ...get().workspace.funnelParams,
          [key]: parseNumber(raw, FUNNEL_PARAM_FIELDS[key]),
        },
      }),

    setCpcParams: (patch) => commit({ cpcParams: { ...get().workspace.cpcParams, ...patch } }),

    addRow: (collection) => {
      const rows = get().workspace[collection];
      commit({ [collection]: [...rows, withId(NEW_ROW[collection](rows.length + 1))] });
    },

    updateRow,

    removeRow: (collection, id) => {
      const { workspace } = get();
      const rows = workspace[collection];
      const index = rows.findIndex((row) => row.id === id);
      if (rows.length <= 1 || index === -1) return;

      const patch: Partial<Workspace> = { [collection]: rows.filter((row) => row.id !== id) };
      if (collection === 'scenarios') {
        // 删除排在前面的方案后，诊断页仍指向原来选中的那一个
        const shifted = index < workspace.diagRefIndex;
        const next = shifted ? workspace.diagRefIndex - 1 : workspace.diagRefIndex;
        patch.diagRefIndex = next >= rows.length - 1 ? 0 : next;
      }
      commit(patch);
    },

    setScenarioCpc: (id, raw) => {
      const cpc = Number.parseFloat(raw);
      const { baseCpc } = get().workspace.funnelParams;
      updateRow('scenarios', id, { cpc: Number.isFinite(cpc) && cpc > 0 ? cpc : baseCpc });
    },

    setScenarioCpm: (id, raw) => {
      const cpm = Number.parseFloat(raw);
      const { funnelParams } = get().workspace;
      updateRow('scenarios', id, {
        cpc:
          Number.isFinite(cpm) && cpm > 0
            ? cpmToCpc(cpm, deriveFunnel(funnelParams))
            : funnelParams.baseCpc,
      });
    },

    resetScenarioTraffic: () =>
      commit({ scenarios: get().workspace.scenarios.map((row) => ({ ...row, cpc: null })) }),

    setDiagnosisReference: (index) => commit({ diagRefIndex: index }),

    replaceAll: (data) => commit(hydrate(data)),

    resetAll: () => commit(hydrate(structuredClone(DEFAULT_WORKSPACE))),
  };
});

/** 当前工作区的纯数据，用于导出与 AI 分析 */
export const getWorkspaceData = (): WorkspaceData =>
  dehydrate(useWorkspaceStore.getState().workspace);
