import { create } from 'zustand';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastData {
  id: string;
  type: ToastType;
  title?: string;
  message: string;
  duration?: number;
}

interface ToastState {
  toast: ToastData | null;
  progress: number;
  showToast: (message: string, type?: ToastType, title?: string, duration?: number) => void;
  hideToast: () => void;
}

let timerId: number | null = null;
let intervalId: number | null = null;

function clearTimers() {
  if (timerId !== null) {
    clearTimeout(timerId);
    timerId = null;
  }
  if (intervalId !== null) {
    clearInterval(intervalId);
    intervalId = null;
  }
}

export const useToastStore = create<ToastState>((set, get) => ({
  toast: null,
  progress: 100,

  hideToast: () => {
    clearTimers();
    set({ toast: null, progress: 100 });
  },

  showToast: (message: string, type: ToastType = 'success', title?: string, duration: number = 5000) => {
    clearTimers();

    const id = Date.now().toString();
    set({ toast: { id, type, title, message, duration }, progress: 100 });

    const intervalStep = 50;
    const decrement = (intervalStep / duration) * 100;

    intervalId = window.setInterval(() => {
      const current = get().progress;
      if (current <= decrement) {
        if (intervalId !== null) {
          clearInterval(intervalId);
          intervalId = null;
        }
        set({ progress: 0 });
      } else {
        set({ progress: current - decrement });
      }
    }, intervalStep);

    timerId = window.setTimeout(() => {
      get().hideToast();
    }, duration);
  },
}));
