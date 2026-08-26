import { create } from 'zustand';
import { UserSubscription } from '../types/workspace';

export type AppView =
  | 'landing'
  | 'workspace'
  | 'viewer'
  | 'editor'
  | 'tools'
  | 'comparison'
  | 'scanner'
  | 'batch'
  | 'workflows'
  | 'admin';

export interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  title: string;
  message?: string;
  durationMs?: number;
}

interface UserState {
  currentView: AppView;
  isCommandPaletteOpen: boolean;
  activeToolId: string | null;
  subscription: UserSubscription;
  toasts: ToastMessage[];

  // Actions
  setCurrentView: (view: AppView) => void;
  openTool: (toolId: string) => void;
  setCommandPaletteOpen: (open: boolean) => void;
  toggleCommandPalette: () => void;
  upgradePlan: (plan: 'free' | 'pro' | 'business') => void;
  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  removeToast: (id: string) => void;
}

export const useUserStore = create<UserState>((set, get) => ({
  currentView: 'landing',
  isCommandPaletteOpen: false,
  activeToolId: null,
  subscription: {
    plan: 'pro',
    monthlyQuotaDocs: 500,
    usedDocsThisMonth: 14,
    storageLimitBytes: 10 * 1024 * 1024 * 1024, // 10 GB
    usedStorageBytes: 110 * 1024 * 1024, // 110 MB
    aiCreditsRemaining: 240,
    validUntil: '2027-01-01',
  },
  toasts: [],

  setCurrentView: (currentView) => set({ currentView }),
  openTool: (activeToolId) => set({ activeToolId, currentView: 'tools' }),
  setCommandPaletteOpen: (isCommandPaletteOpen) => set({ isCommandPaletteOpen }),
  toggleCommandPalette: () => set((s) => ({ isCommandPaletteOpen: !s.isCommandPaletteOpen })),

  upgradePlan: (plan) => {
    const limits = {
      free: { monthlyQuotaDocs: 20, storageLimitBytes: 500 * 1024 * 1024, aiCreditsRemaining: 15 },
      pro: { monthlyQuotaDocs: 500, storageLimitBytes: 10 * 1024 * 1024 * 1024, aiCreditsRemaining: 250 },
      business: { monthlyQuotaDocs: 5000, storageLimitBytes: 100 * 1024 * 1024 * 1024, aiCreditsRemaining: 2000 },
    }[plan];

    set((state) => ({
      subscription: {
        ...state.subscription,
        plan,
        ...limits,
      },
    }));

    get().addToast({
      type: 'success',
      title: `Upgraded to ${plan.toUpperCase()} Plan`,
      message: 'Your quota limits and premium tools are now updated.',
    });
  },

  addToast: (toast) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`;
    const newToast: ToastMessage = { ...toast, id };
    set((state) => ({ toasts: [...state.toasts, newToast] }));

    setTimeout(() => {
      get().removeToast(id);
    }, toast.durationMs || 4000);
  },

  removeToast: (id) => {
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
  },
}));
