import { SegmentedControl } from '@/shared/ui/SegmentedControl';
import { useThemeStore } from '@/store/themeStore';

const SEGMENTS = [
  { value: 'system', label: '跟随系统', icon: 'appearance' },
  { value: 'light', label: '浅色', icon: 'sun' },
  { value: 'dark', label: '深色', icon: 'moon' },
] as const;

export function ThemeSwitch() {
  const mode = useThemeStore((state) => state.mode);
  const setMode = useThemeStore((state) => state.setMode);
  return <SegmentedControl label="外观" value={mode} segments={SEGMENTS} onChange={setMode} />;
}
