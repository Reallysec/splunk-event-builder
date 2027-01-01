import { create } from "zustand";
import { ConnectionConfig, GeneratorStatus, MetricPoint, IndexStats, RecentEvent } from "../types";
import type { Lang } from "../i18n/translations";

let _nextEventId = 0;

type Theme = "dark" | "light";

interface AppState {
  // Connection
  connection: ConnectionConfig;
  isConnected: boolean;
  connectionError: string;

  // Stanzas
  enabledStanzas: Set<string>;

  // Generator
  status: GeneratorStatus;
  totalEvents: number;
  metrics: MetricPoint[];
  indexStats: IndexStats[];
  recentEvents: RecentEvent[];

  // Preferences (persisted in localStorage)
  theme: Theme;
  language: Lang;
  defaultEps: number;
  autoStart: boolean;

  // Actions
  setConnection: (cfg: Partial<ConnectionConfig>) => void;
  saveConnection: (cfg: ConnectionConfig) => void;
  setConnected: (ok: boolean, error?: string) => void;
  toggleStanza: (name: string) => void;
  enableCategory: (category: string, stanzaNames: string[]) => void;
  disableCategory: (category: string, stanzaNames: string[]) => void;
  disableAll: () => void;
  setStatus: (s: GeneratorStatus) => void;
  addMetricPoint: (eps: number) => void;
  updateIndexStats: (stats: IndexStats[]) => void;
  addRecentEvents: (events: Array<{ index: string; sourcetype: string; host: string; source: string; event: string }>) => void;
  clearRecentEvents: () => void;
  setTheme: (t: Theme) => void;
  setLanguage: (l: Lang) => void;
  setDefaultEps: (v: number) => void;
  setAutoStart: (v: boolean) => void;
}

function load<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key);
    return v !== null ? JSON.parse(v) : fallback;
  } catch {
    return fallback;
  }
}

export const useAppStore = create<AppState>((set) => ({
  connection: load<ConnectionConfig>("eg-connection", {
    splunkUrl:   "https://localhost:8089",
    splunkToken: "",
    hecUrl:      "https://localhost:8088",
    hecToken:    "",
    verifySsl:   false,
  }),
  isConnected: false,
  connectionError: "",

  enabledStanzas: new Set<string>(),
  status: "stopped",
  totalEvents: 0,
  metrics: [],
  indexStats: [],
  recentEvents: [],

  // Persisted preferences
  theme:      load<Theme>("eg-theme",    "dark"),
  language:   load<Lang> ("eg-lang",     "zh"),
  defaultEps: load<number>("eg-eps",     200),
  autoStart:  load<boolean>("eg-auto",   false),

  setConnection: (cfg) =>
    set((s) => ({ connection: { ...s.connection, ...cfg } })),

  saveConnection: (cfg) => {
    localStorage.setItem("eg-connection", JSON.stringify(cfg));
    set({ connection: cfg });
  },

  setConnected: (ok, error = "") =>
    set({ isConnected: ok, connectionError: error }),

  toggleStanza: (name) =>
    set((s) => {
      const next = new Set(s.enabledStanzas);
      next.has(name) ? next.delete(name) : next.add(name);
      return { enabledStanzas: next };
    }),

  enableCategory: (_, names) =>
    set((s) => {
      const next = new Set(s.enabledStanzas);
      names.forEach((n) => next.add(n));
      return { enabledStanzas: next };
    }),

  disableCategory: (_, names) =>
    set((s) => {
      const next = new Set(s.enabledStanzas);
      names.forEach((n) => next.delete(n));
      return { enabledStanzas: next };
    }),

  disableAll: () => set({ enabledStanzas: new Set() }),

  setStatus: (status) => set({ status }),

  addMetricPoint: (eps) =>
    set((s) => {
      const now = new Date().toLocaleTimeString("zh-CN", { hour12: false });
      const metrics = [...s.metrics, { time: now, eps }].slice(-60);
      return { metrics, totalEvents: s.totalEvents + eps };
    }),

  updateIndexStats: (indexStats) => set({ indexStats }),

  addRecentEvents: (events) =>
    set((s) => {
      const now = new Date().toLocaleTimeString("zh-CN", { hour12: false });
      const newItems: RecentEvent[] = events.map(e => ({
        id: _nextEventId++,
        time: now,
        index: e.index,
        sourcetype: e.sourcetype,
        host: e.host,
        source: e.source,
        event: e.event,
      }));
      return { recentEvents: [...newItems, ...s.recentEvents].slice(0, 300) };
    }),

  clearRecentEvents: () => set({ recentEvents: [] }),

  setTheme: (theme) => {
    localStorage.setItem("eg-theme", JSON.stringify(theme));
    document.documentElement.setAttribute("data-theme", theme);
    set({ theme });
  },

  setLanguage: (language) => {
    localStorage.setItem("eg-lang", JSON.stringify(language));
    set({ language });
  },

  setDefaultEps: (defaultEps) => {
    localStorage.setItem("eg-eps", JSON.stringify(defaultEps));
    set({ defaultEps });
  },

  setAutoStart: (autoStart) => {
    localStorage.setItem("eg-auto", JSON.stringify(autoStart));
    set({ autoStart });
  },
}));
