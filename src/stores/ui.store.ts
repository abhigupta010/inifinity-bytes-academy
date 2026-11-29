import { create } from "zustand";

type ThemeMode = "light" | "dark";

interface UIState {
  sidebarOpen: boolean;
  themeMode: ThemeMode;

  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  toggleTheme: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: true,
  themeMode: "light",

  toggleSidebar: () =>
    set((state) => ({
      sidebarOpen: !state.sidebarOpen,
    })),

  setSidebarOpen: (open) =>
    set({
      sidebarOpen: open,
    }),

  toggleTheme: () =>
    set((state) => ({
      themeMode:
        state.themeMode === "light"
          ? "dark"
          : "light",
    })),
}));