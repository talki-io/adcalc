import { STORAGE_KEY } from '@/config/app';
import { parseWorkspace } from '@/services/storage/workspaceSchema';
import type { WorkspaceData } from '@/types/workspace';

/** 工作区的读写接口。以后改为云端同步时，只需要换掉这里的实现 */
export const workspaceRepository = {
  load(): WorkspaceData | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw === null) return null;
      const result = parseWorkspace(raw);
      return result.ok ? result.data : null;
    } catch {
      // 浏览器禁用了本地存储
      return null;
    }
  },

  /** 返回是否写入成功，失败通常是存储被禁用或空间已满 */
  save(data: WorkspaceData): boolean {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      return true;
    } catch {
      return false;
    }
  },
};
