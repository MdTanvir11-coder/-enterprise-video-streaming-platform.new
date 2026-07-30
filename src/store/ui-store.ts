"use client";

import { create } from "zustand";

export interface ToastItem {
  id: string;
  message: string;
  variant?: "success" | "error" | "info";
}

interface UiState {
  sidebarOpen: boolean;
  theaterMode: boolean;
  toasts: ToastItem[];
  toggleSidebar: () => void;
  setSidebar: (open: boolean) => void;
  setTheaterMode: (v: boolean) => void;
  pushToast: (message: string, variant?: ToastItem["variant"]) => void;
  removeToast: (id: string) => void;
}

export const useUiStore = create<UiState>((set) => ({
  sidebarOpen: true,
  theaterMode: false,
  toasts: [],
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  setSidebar: (open) => set({ sidebarOpen: open }),
  setTheaterMode: (v) => set({ theaterMode: v }),
  pushToast: (message, variant = "info") =>
    set((s) => ({
      toasts: [...s.toasts, { id: Math.random().toString(36).slice(2), message, variant }],
    })),
  removeToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));
