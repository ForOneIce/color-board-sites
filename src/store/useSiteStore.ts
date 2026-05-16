import { create } from 'zustand';
import { Site, AppData, ViewMode } from '../types';
import { getRandomWatercolor } from '../constants/colors';
import { SAMPLE_SITES } from '../utils/sampleData';

const STORAGE_KEY = 'palette_app_data';

const loadFromStorage = (): AppData => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  // First time – seed with sample sites
  const now = Date.now();
  const sites: Site[] = SAMPLE_SITES.map((s, i) => ({
    ...s,
    id: `site_sample_${i}`,
    createdAt: now - (SAMPLE_SITES.length - i) * 1000,
  }));
  const clickCounts: Record<string, number> = {};
  sites.forEach((s, i) => { clickCounts[s.id] = SAMPLE_SITES.length - i; });
  return { sites, clickCounts };
};

const saveToStorage = (data: AppData) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {}
};

interface SiteStore {
  sites: Site[];
  clickCounts: Record<string, number>;
  viewMode: ViewMode;
  showCommandPalette: boolean;
  showAddModal: boolean;
  editingSite: Site | null;
  todayColors: string[];

  // actions
  addSite: (site: Omit<Site, 'id' | 'createdAt'>) => void;
  updateSite: (id: string, updates: Partial<Site>) => void;
  deleteSite: (id: string) => void;
  clickSite: (id: string) => void;
  setViewMode: (mode: ViewMode) => void;
  setShowCommandPalette: (show: boolean) => void;
  setShowAddModal: (show: boolean) => void;
  setEditingSite: (site: Site | null) => void;
  exportData: () => void;
  importData: (json: string) => void;
  getSortedSites: () => Site[];
}

export const useSiteStore = create<SiteStore>((set, get) => {
  const initialData = loadFromStorage();

  return {
    sites: initialData.sites,
    clickCounts: initialData.clickCounts,
    viewMode: 'palette',
    showCommandPalette: false,
    showAddModal: false,
    editingSite: null,
    todayColors: [],

    getSortedSites: () => {
      const { sites, clickCounts } = get();
      return [...sites].sort((a, b) => {
        const ca = clickCounts[a.id] || 0;
        const cb = clickCounts[b.id] || 0;
        if (cb !== ca) return cb - ca;
        return (b.lastClickedAt || b.createdAt) - (a.lastClickedAt || a.createdAt);
      });
    },

    addSite: (siteData) => {
      const id = `site_${Date.now()}_${Math.random().toString(36).slice(2)}`;
      const newSite: Site = {
        ...siteData,
        id,
        color: siteData.color || getRandomWatercolor(),
        createdAt: Date.now(),
      };
      set((state) => {
        const sites = [...state.sites, newSite];
        const clickCounts = { ...state.clickCounts, [id]: 1 };
        const data = { sites, clickCounts };
        saveToStorage(data);
        return { sites, clickCounts };
      });
    },

    updateSite: (id, updates) => {
      set((state) => {
        const sites = state.sites.map((s) => (s.id === id ? { ...s, ...updates } : s));
        const data = { sites, clickCounts: state.clickCounts };
        saveToStorage(data);
        return { sites };
      });
    },

    deleteSite: (id) => {
      set((state) => {
        const sites = state.sites.filter((s) => s.id !== id);
        const clickCounts = { ...state.clickCounts };
        delete clickCounts[id];
        const data = { sites, clickCounts };
        saveToStorage(data);
        return { sites, clickCounts };
      });
    },

    clickSite: (id) => {
      set((state) => {
        const clickCounts = {
          ...state.clickCounts,
          [id]: (state.clickCounts[id] || 0) + 1,
        };
        const sites = state.sites.map((s) =>
          s.id === id ? { ...s, lastClickedAt: Date.now() } : s
        );
        const clickedSite = sites.find((s) => s.id === id);
        const todayColors = clickedSite
          ? [...state.todayColors.slice(-19), clickedSite.color]
          : state.todayColors;
        const data = { sites, clickCounts };
        saveToStorage(data);
        return { sites, clickCounts, todayColors };
      });
    },

    setViewMode: (mode) => set({ viewMode: mode }),
    setShowCommandPalette: (show) => set({ showCommandPalette: show }),
    setShowAddModal: (show) => set({ showAddModal: show }),
    setEditingSite: (site) => set({ editingSite: site }),

    exportData: () => {
      const { sites, clickCounts } = get();
      const data = JSON.stringify({ sites, clickCounts }, null, 2);
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `palette_backup_${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    },

    importData: (json) => {
      try {
        const data: AppData = JSON.parse(json);
        if (data.sites && Array.isArray(data.sites)) {
          saveToStorage(data);
          set({ sites: data.sites, clickCounts: data.clickCounts || {} });
        }
      } catch (e) {
        console.error('Import failed:', e);
      }
    },
  };
});
