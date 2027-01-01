import { create } from "zustand";
import { ConnectionConfig, GeneratorStatus, MetricPoint, IndexStats, RecentEvent, CheckResult } from "../types";
import type { Lang } from "../i18n/translations";

let _nextEventId = 0;

type Theme = "dark" | "light";

interface AppState {
  // Connection
  connection: ConnectionConfig;
  isConnected: boolean;              // HEC works, and REST too if it was tested
  restCheck: CheckResult | null;     // null = not tested
  hecCheck: CheckResult | null;
  testedConnection: ConnectionConfig | null;

  // Stanzas
  enabledStanzas: Set<string>;

  // Generator
  status: GeneratorStatus;
  runId: number;                     // changes on every start, not on resume
  hecStatus: CheckResult | null;     // result of the latest batch
  totalEvents: number;               // accepted by Splunk in this run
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
  setChecks: (tested: ConnectionConfig, rest: CheckResult | null, hec: CheckResult | null) => void;
  toggleStanza: (name: string) => void;
  enableCategory: (category: string, stanzaNames: string[]) => void;
  disableCategory: (category: string, stanzaNames: string[]) => void;
  disableAll: () => void;
  setStatus: (s: GeneratorStatus) => void;
  setHecStatus: (s: CheckResult) => void;
  addSentEvents: (count: number) => void;
  recordSecond: (sentByIndex: Record<string, number>) => void;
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
    verifySsl:   true,
  }),
  isConnected: false,
  restCheck: null,
  hecCheck: null,
  testedConnection: null,

  enabledStanzas: new Set<string>(),
  status: "stopped",
  runId: 0,
  hecStatus: null,
  totalEvents: 0,
  metrics: [],
  indexStats: [],
  recentEvents: [],

  // Persisted preferences
  theme:      load<Theme>("eg-theme",    "dark"),
  language:   load<Lang> ("eg-lang",     navigator.language.startsWith("zh") ? "zh" : "en"),
  defaultEps: load<number>("eg-eps",     200),
  autoStart:  load<boolean>("eg-auto",   false),

  setConnection: (cfg) =>
    set((s) => ({ connection: { ...s.connection, ...cfg } })),

  saveConnection: (cfg) => {
    localStorage.setItem("eg-connection", JSON.stringify(cfg));
    set((s) => {
      const t = s.testedConnection;
      const stillValid = t !== null
        && t.splunkUrl === cfg.splunkUrl && t.splunkToken === cfg.splunkToken
        && t.hecUrl === cfg.hecUrl && t.hecToken === cfg.hecToken
        && t.verifySsl === cfg.verifySsl;
      return stillValid
        ? { connection: cfg }
        : { connection: cfg, isConnected: false, restCheck: null, hecCheck: null, testedConnection: null };
    });
  },

  setChecks: (testedConnection, restCheck, hecCheck) => {
    const isConnected = hecCheck?.ok === true && restCheck?.ok !== false;
    set({ testedConnection, restCheck, hecCheck, isConnected });
  },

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

  setStatus: (status) =>
    set((s) => {
      if (status === "stopped") return { status, hecStatus: null };
      if (status === "running" && s.status === "stopped") {
        return { status, runId: s.runId + 1, totalEvents: 0, metrics: [], indexStats: [] };
      }
      return { status };
    }),

  setHecStatus: (hecStatus) => set({ hecStatus }),

  addSentEvents: (count) => set((s) => ({ totalEvents: s.totalEvents + count })),

  recordSecond: (sentByIndex) =>
    set((s) => {
      const time = new Date().toLocaleTimeString("zh-CN", { hour12: false });
      const eps = Object.values(sentByIndex).reduce((a, b) => a + b, 0);
      // Keep every index seen in this run, so the list does not jump at low rates
      const indexes = new Set([...s.indexStats.map((i) => i.index), ...Object.keys(sentByIndex)]);
      return {
        metrics: [...s.metrics, { time, eps }].slice(-60),
        indexStats: [...indexes].map((index) => ({ index, eps: sentByIndex[index] ?? 0 })),
      };
    }),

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
