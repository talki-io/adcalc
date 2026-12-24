import { useRef, useState } from 'react';
import { EXPORT_FILENAME } from '@/config/app';
import { parseWorkspace } from '@/services/storage/workspaceSchema';
import { downloadJson } from '@/shared/lib/file';
import { Button } from '@/shared/ui/Button';
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog';
import { useToastStore } from '@/store/toastStore';
import { getWorkspaceData, useWorkspaceStore } from '@/store/workspaceStore';

export function WorkspaceActions() {
  const fileInput = useRef<HTMLInputElement>(null);
  const [confirming, setConfirming] = useState(false);
  const showToast = useToastStore((state) => state.show);
  const { replaceAll, resetAll } = useWorkspaceStore.getState();

  const importFile = async (file: File) => {
    const result = parseWorkspace(await file.text());
    if (result.ok) {
      replaceAll(result.data);
      showToast('配置已导入');
    } else {
      showToast(`没有导入：${result.reason}`, 'bad');
    }
  };

  return (
    <>
      <Button
        variant="toolbar"
        icon="export"
        title="导出配置"
        onClick={() => {
          downloadJson(EXPORT_FILENAME, getWorkspaceData());
          showToast('配置已导出');
        }}
      >
        导出配置
      </Button>
      <Button
        variant="toolbar"
        icon="import"
        title="导入配置"
        onClick={() => fileInput.current?.click()}
      >
        导入配置
      </Button>
      <input
        ref={fileInput}
        type="file"
        accept=".json,application/json"
        aria-label="选择配置文件"
        hidden
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void importFile(file);
          // 清空后才能再次选择同一个文件
          event.target.value = '';
        }}
      />
      <Button variant="toolbar" icon="reset" title="恢复默认" onClick={() => setConfirming(true)}>
        恢复默认
      </Button>
      <ConfirmDialog
        open={confirming}
        title="恢复默认数据？"
        description="所有参数和表格会变回初始示例，当前填写的内容会丢失。需要保留的话，先导出配置。"
        confirmLabel="恢复默认"
        onClose={() => setConfirming(false)}
        onConfirm={() => {
          resetAll();
          showToast('已恢复默认数据');
        }}
      />
    </>
  );
}
