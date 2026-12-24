import { create } from 'zustand';
import { TOAST_DURATION_MS } from '@/config/app';
import type { Tone } from '@/types/workspace';

interface ToastState {
  message: string | null;
  tone: Tone;
  show: (message: string, tone?: Tone) => void;
}

let timer: ReturnType<typeof setTimeout> | undefined;

export const useToastStore = create<ToastState>()((set) => ({
  message: null,
  tone: 'good',
  show: (message, tone = 'good') => {
    clearTimeout(timer);
    set({ message, tone });
    timer = setTimeout(() => set({ message: null }), TOAST_DURATION_MS[tone]);
  },
}));
