import { create } from 'zustand';
import { preferencesRepository } from '@/services/storage/preferencesRepository';
import type { ThemeMode } from '@/types/preferences';

interface ThemeState {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
}

export const useThemeStore = create<ThemeState>()((set) => ({
  mode: preferencesRepository.loadTheme(),
  setMode: (mode) => {
    preferencesRepository.saveTheme(mode);
    set({ mode });
  },
}));
