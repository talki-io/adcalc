import { useLayoutEffect } from 'react';
import { useThemeStore } from '@/store/themeStore';

/** 把外观偏好写到页面上。跟随系统时不需要监听，由 CSS 的 color-scheme 自动处理 */
export function useApplyTheme() {
  const mode = useThemeStore((state) => state.mode);

  useLayoutEffect(() => {
    const root = document.documentElement;
    if (mode === 'system') delete root.dataset.theme;
    else root.dataset.theme = mode;

    // 手机浏览器地址栏的颜色
    document.querySelectorAll<HTMLMetaElement>('meta[data-scheme]').forEach((meta) => {
      const { scheme } = meta.dataset;
      if (mode === 'system') meta.media = `(prefers-color-scheme: ${scheme})`;
      else meta.media = scheme === mode ? 'all' : 'not all';
    });
  }, [mode]);
}
