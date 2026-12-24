import { THEME_STORAGE_KEY } from '@/config/app';
import type { ThemeMode } from '@/types/preferences';

/** 界面偏好的读写，与测算数据分开存放 */
export const preferencesRepository = {
  loadTheme(): ThemeMode {
    try {
      const value = localStorage.getItem(THEME_STORAGE_KEY);
      return value === 'light' || value === 'dark' ? value : 'system';
    } catch {
      return 'system';
    }
  },

  saveTheme(mode: ThemeMode): void {
    try {
      if (mode === 'system') localStorage.removeItem(THEME_STORAGE_KEY);
      else localStorage.setItem(THEME_STORAGE_KEY, mode);
    } catch {
      // 存储不可用时只在本次打开期间生效
    }
  },
};
