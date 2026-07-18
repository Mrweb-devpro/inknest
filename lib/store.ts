import { create } from "zustand";
import { persist } from "zustand/middleware";

export type ThemeMode = "light" | "dark" | "system";
export type SortMode = "updated" | "created" | "az" | "za" | "opened" | "manual";
export type SidebarView = "all" | "favorites" | "recent" | "archive" | "trash";

interface AppState {
  activeNoteId: string | null;
  setActiveNoteId: (id: string | null) => void;

  view: SidebarView;
  setView: (v: SidebarView) => void;

  theme: ThemeMode;
  setTheme: (t: ThemeMode) => void;

  sort: SortMode;
  setSort: (s: SortMode) => void;

  rightPanelOpen: boolean;
  toggleRightPanel: () => void;

  sidebarOpen: boolean;
  toggleSidebar: () => void;

  commandOpen: boolean;
  setCommandOpen: (o: boolean) => void;

  expandedFolders: Record<string, boolean>;
  toggleFolder: (id: string) => void;

  editorFontSize: number;
  setEditorFontSize: (n: number) => void;
}

export const useApp = create<AppState>()(
  persist(
    (set) => ({
      activeNoteId: null,
      setActiveNoteId: (id) => set({ activeNoteId: id }),

      view: "all",
      setView: (view) => set({ view }),

      theme: "system",
      setTheme: (theme) => set({ theme }),

      sort: "updated",
      setSort: (sort) => set({ sort }),

      rightPanelOpen: true,
      toggleRightPanel: () => set((s) => ({ rightPanelOpen: !s.rightPanelOpen })),

      sidebarOpen: true,
      toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),

      commandOpen: false,
      setCommandOpen: (commandOpen) => set({ commandOpen }),

      expandedFolders: {},
      toggleFolder: (id) => set((s) => ({ expandedFolders: { ...s.expandedFolders, [id]: !s.expandedFolders[id] } })),

      editorFontSize: 17,
      setEditorFontSize: (editorFontSize) => set({ editorFontSize }),
    }),
    { name: "inknest-app" },
  ),
);
