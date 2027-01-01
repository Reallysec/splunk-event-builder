import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "../store/useAppStore";
import { PageWrapper } from "../components/PageWrapper";
import { useT } from "../i18n/useT";
import { Trash2, Activity, ChevronRight } from "lucide-react";
import type { RecentEvent } from "../types";

// ── Index color map ────────────────────────────────────────────────────────────
const INDEX_COLORS: Record<string, { bg: string; fg: string; bar: string }> = {
  linux:          { bg: "rgba(34,197,94,0.12)",   fg: "#22c55e",  bar: "#22c55e" },
  network:        { bg: "rgba(59,130,246,0.12)",  fg: "#60a5fa",  bar: "#3b82f6" },
  web:            { bg: "rgba(249,115,22,0.12)",  fg: "#fb923c",  bar: "#f97316" },
  windows:        { bg: "rgba(167,139,250,0.12)", fg: "#a78bfa",  bar: "#8b5cf6" },
  dns:            { bg: "rgba(6,182,212,0.12)",   fg: "#22d3ee",  bar: "#06b6d4" },
  vpn:            { bg: "rgba(20,184,166,0.12)",  fg: "#2dd4bf",  bar: "#14b8a6" },
  aws:            { bg: "rgba(234,179,8,0.12)",   fg: "#facc15",  bar: "#eab308" },
  ids:            { bg: "rgba(239,68,68,0.12)",   fg: "#f87171",  bar: "#ef4444" },
  email:          { bg: "rgba(236,72,153,0.12)",  fg: "#f472b6",  bar: "#ec4899" },
  database:       { bg: "rgba(99,102,241,0.12)",  fg: "#818cf8",  bar: "#6366f1" },
  o365:           { bg: "rgba(14,165,233,0.12)",  fg: "#38bdf8",  bar: "#0ea5e9" },
  proxy:          { bg: "rgba(245,158,11,0.12)",  fg: "#fbbf24",  bar: "#f59e0b" },
  kubernetes:     { bg: "rgba(0,212,255,0.10)",   fg: "#00d4ff",  bar: "#00b4d8" },
  edr:            { bg: "rgba(244,63,94,0.12)",   fg: "#fb7185",  bar: "#f43f5e" },
  identity:       { bg: "rgba(139,92,246,0.12)",  fg: "#c084fc",  bar: "#a855f7" },
  virtualization: { bg: "rgba(16,185,129,0.12)",  fg: "#34d399",  bar: "#10b981" },
  gcp:            { bg: "rgba(250,204,21,0.12)",  fg: "#fde047",  bar: "#eab308" },
  saas:           { bg: "rgba(251,146,60,0.12)",  fg: "#fb923c",  bar: "#f97316" },
  monitoring:     { bg: "rgba(148,163,184,0.10)", fg: "#94a3b8",  bar: "#64748b" },
  itsm:           { bg: "rgba(96,165,250,0.12)",  fg: "#93c5fd",  bar: "#60a5fa" },
  pam:            { bg: "rgba(192,132,252,0.12)", fg: "#d8b4fe",  bar: "#c084fc" },
  main:           { bg: "rgba(100,116,139,0.10)", fg: "#94a3b8",  bar: "#475569" },
};
const fallbackColor = { bg: "rgba(100,116,139,0.10)", fg: "#94a3b8", bar: "#475569" };
const ic = (index: string) => INDEX_COLORS[index] ?? fallbackColor;

// ── Parsers ────────────────────────────────────────────────────────────────────
function tryJson(s: string): Record<string, unknown> | null {
  try {
    const v = JSON.parse(s);
    return typeof v === "object" && v !== null && !Array.isArray(v) ? v as Record<string, unknown> : null;
  } catch { return null; }
}

function tryKeyValue(s: string): Record<string, string> | null {
  const re = /(\w[\w.:-]*)=(?:"([^"]*)"|(\S+))/g;
  const out: Record<string, string> = {};
  let m; let n = 0;
  while ((m = re.exec(s)) !== null) { out[m[1]] = m[2] ?? m[3] ?? ""; n++; }
  return n >= 3 ? out : null;
}

// ── JSON renderer ──────────────────────────────────────────────────────────────
function JsonNode({ v, depth = 0 }: { v: unknown; depth?: number }) {
  const pad = depth * 14;
  if (v === null)            return <span className="text-[#94a3b8]">null</span>;
  if (typeof v === "boolean") return <span className="text-[#a78bfa]">{String(v)}</span>;
  if (typeof v === "number")  return <span className="text-[#fbbf24]">{v}</span>;
  if (typeof v === "string")  return <span className="text-[#86efac]">"{v}"</span>;
  if (Array.isArray(v)) {
    if (!v.length) return <span style={{ color: "var(--v3)" }}>[]</span>;
    return (
      <span>
        <span style={{ color: "var(--v3)" }}>[</span>
        {v.map((item, i) => (
          <div key={i} style={{ paddingLeft: pad + 14 }}>
            <JsonNode v={item} depth={depth + 1} />
            {i < v.length - 1 && <span style={{ color: "var(--v3)" }}>,</span>}
          </div>
        ))}
        <span style={{ color: "var(--v3)" }}>]</span>
      </span>
    );
  }
  if (typeof v === "object") {
    const entries = Object.entries(v as Record<string, unknown>);
    if (!entries.length) return <span style={{ color: "var(--v3)" }}>{"{}"}</span>;
    return (
      <span>
        <span style={{ color: "var(--v3)" }}>{"{"}</span>
        {entries.map(([k, val], i) => (
          <div key={k} style={{ paddingLeft: pad + 14 }}>
            <span className="text-[#7dd3fc]">"{k}"</span>
            <span style={{ color: "var(--v3)" }}>: </span>
            <JsonNode v={val} depth={depth + 1} />
            {i < entries.length - 1 && <span style={{ color: "var(--v3)" }}>,</span>}
          </div>
        ))}
        <span style={{ color: "var(--v3)" }}>{"}"}</span>
      </span>
    );
  }
  return <span>{String(v)}</span>;
}

// ── Expanded detail panel ──────────────────────────────────────────────────────
function EventDetail({ ev }: { ev: RecentEvent }) {
  const json = tryJson(ev.event);
  const kv   = !json ? tryKeyValue(ev.event) : null;

  return (
    <div className="px-5 pb-4 pt-2 text-[11px] font-mono space-y-3"
         style={{ borderTop: `1px solid var(--border)`, background: "var(--bg-2)" }}>

      {/* Metadata row */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "INDEX",      value: ev.index      },
          { label: "SOURCETYPE", value: ev.sourcetype },
          { label: "HOST",       value: ev.host       },
          { label: "SOURCE",     value: ev.source     },
        ].map(({ label, value }) => (
          <div key={label} className="space-y-0.5">
            <p className="text-[9px] tracking-widest uppercase" style={{ color: "var(--v4)" }}>{label}</p>
            <p className="truncate" style={{ color: "var(--v2)" }}>{value}</p>
          </div>
        ))}
      </div>

      {/* Event content */}
      <div className="rounded-lg p-3 overflow-x-auto"
           style={{ background: "var(--bg)", border: "1px solid var(--border)" }}>
        <p className="text-[9px] tracking-widest uppercase mb-2" style={{ color: "var(--v4)" }}>EVENT</p>

        {json ? (
          /* JSON */
          <div className="text-[11px] leading-relaxed">
            <JsonNode v={json} />
          </div>
        ) : kv ? (
          /* Key-value table */
          <div className="space-y-1">
            {Object.entries(kv).map(([k, val]) => (
              <div key={k} className="flex items-baseline gap-2">
                <span className="text-[#7dd3fc] flex-shrink-0" style={{ minWidth: 140 }}>{k}</span>
                <span style={{ color: "var(--v2)" }}>{val}</span>
              </div>
            ))}
          </div>
        ) : (
          /* Raw text */
          <pre className="whitespace-pre-wrap break-all leading-relaxed"
               style={{ color: "var(--v2)" }}>
            {ev.event}
          </pre>
        )}
      </div>
    </div>
  );
}

// ── Log row ────────────────────────────────────────────────────────────────────
function LogRow({ ev, open, onToggle }: { ev: RecentEvent; open: boolean; onToggle: () => void }) {
  const c = ic(ev.index);

  return (
    <div style={{ borderBottom: "1px solid var(--border)" }}>
      {/* Summary row */}
      <div
        className="flex items-center gap-0 cursor-pointer select-none group"
        onClick={onToggle}
        style={{ background: open ? "var(--bg-2)" : "transparent" }}
        onMouseEnter={e => { if (!open) (e.currentTarget as HTMLElement).style.background = "var(--bg-2)"; }}
        onMouseLeave={e => { if (!open) (e.currentTarget as HTMLElement).style.background = "transparent"; }}
      >
        {/* Left color bar */}
        <div className="flex-shrink-0 self-stretch w-[3px] rounded-r"
             style={{ background: open ? c.bar : "transparent",
                      transition: "background 0.15s" }} />

        {/* Chevron */}
        <div className="flex-shrink-0 w-8 flex items-center justify-center py-2.5">
          <ChevronRight size={11}
            className="transition-transform duration-150"
            style={{ color: "var(--v4)", transform: open ? "rotate(90deg)" : "rotate(0deg)" }} />
        </div>

        {/* Time */}
        <span className="flex-shrink-0 text-[10px] font-mono tabular-nums pr-4"
              style={{ color: "var(--v4)", minWidth: 72 }}>
          {ev.time}
        </span>

        {/* Index badge */}
        <span className="flex-shrink-0 text-[10px] font-mono px-1.5 py-0.5 rounded mr-3"
              style={{ background: c.bg, color: c.fg, minWidth: 72, textAlign: "center" }}>
          {ev.index}
        </span>

        {/* Sourcetype */}
        <span className="flex-shrink-0 text-[10px] font-mono mr-4"
              style={{ color: "var(--v3)", minWidth: 150, maxWidth: 190 }}>
          {ev.sourcetype}
        </span>

        {/* Host */}
        <span className="flex-shrink-0 text-[10px] font-mono mr-4 hidden xl:block"
              style={{ color: "var(--v4)", minWidth: 90, maxWidth: 120 }}>
          {ev.host}
        </span>

        {/* Event preview */}
        <span className="text-[11px] font-mono truncate flex-1 pr-4"
              style={{ color: open ? "var(--v1)" : "var(--v2)" }}>
          {ev.event}
        </span>
      </div>

      {/* Expanded detail */}
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="detail"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.18 }}
            style={{ overflow: "hidden" }}
          >
            <EventDetail ev={ev} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Page ───────────────────────────────────────────────────────────────────────
export function EventLog() {
  const { recentEvents, clearRecentEvents, status } = useAppStore();
  const t = useT();
  const el = t.eventLog;
  const [openIds, setOpenIds] = useState<Set<number>>(new Set());
  // While a row is open the list stands still, so new events cannot push it out
  const [frozen, setFrozen] = useState<RecentEvent[] | null>(null);
  const rows = frozen ?? recentEvents;

  function toggle(id: number) {
    const next = new Set(openIds);
    next.has(id) ? next.delete(id) : next.add(id);
    setOpenIds(next);
    setFrozen(next.size > 0 ? rows : null);
  }

  function clear() {
    clearRecentEvents();
    setOpenIds(new Set());
    setFrozen(null);
  }

  return (
    <PageWrapper>
      <div className="flex flex-col h-full">

        {/* Header */}
        <div className="flex items-center justify-between px-8 py-5 border-b flex-shrink-0"
             style={{ borderColor: "var(--border)" }}>
          <div>
            <p className="text-[11px] font-mono uppercase tracking-widest mb-0.5"
               style={{ color: "var(--v3)" }}>{el.category}</p>
            <h1 className="text-xl font-semibold tracking-tight"
                style={{ color: "var(--v1)" }}>{el.title}</h1>
          </div>
          <div className="flex items-center gap-4">
            {rows.length > 0 && (
              <div className="flex items-center gap-1.5">
                <Activity size={11} style={{ color: "var(--v4)" }} />
                <span className="text-[11px] font-mono tabular-nums" style={{ color: "var(--v4)" }}>
                  {rows.length} {el.events}
                </span>
              </div>
            )}
            <div className="flex items-center gap-2">
              <span className={status === "running" ? "dot-amber" : "dot-gray"} />
              <span className="text-[12px] font-mono capitalize" style={{ color: "var(--v3)" }}>
                {status === "running" ? el.running : status === "paused" ? el.paused : el.stopped}
              </span>
            </div>
            {rows.length > 0 && (
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                onClick={clear} className="v-btn v-btn-ghost">
                <Trash2 size={11} />{el.clear}
              </motion.button>
            )}
          </div>
        </div>

        {/* Column headers */}
        {rows.length > 0 && (
          <div className="flex items-center gap-0 px-0 py-1.5 border-b flex-shrink-0"
               style={{ borderColor: "var(--border)", background: "var(--bg-2)" }}>
            <div className="w-[3px] flex-shrink-0" />
            <div className="w-8 flex-shrink-0" />
            <span className="flex-shrink-0 text-[9px] font-mono tracking-widest uppercase pr-4"
                  style={{ color: "var(--v4)", minWidth: 72 }}>TIME</span>
            <span className="flex-shrink-0 text-[9px] font-mono tracking-widest uppercase mr-3"
                  style={{ color: "var(--v4)", minWidth: 72 }}>INDEX</span>
            <span className="flex-shrink-0 text-[9px] font-mono tracking-widest uppercase mr-4"
                  style={{ color: "var(--v4)", minWidth: 150 }}>SOURCETYPE</span>
            <span className="flex-shrink-0 text-[9px] font-mono tracking-widest uppercase mr-4 hidden xl:block"
                  style={{ color: "var(--v4)", minWidth: 90 }}>HOST</span>
            <span className="text-[9px] font-mono tracking-widest uppercase flex-1"
                  style={{ color: "var(--v4)" }}>MESSAGE</span>
          </div>
        )}

        {/* List */}
        <div className="flex-1 overflow-y-auto min-h-0">
          {rows.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <p className="text-[12px] font-mono text-center px-8" style={{ color: "var(--v4)" }}>
                {el.noEvents}
              </p>
            </div>
          ) : (
            rows.map(ev => (
              <LogRow key={ev.id} ev={ev} open={openIds.has(ev.id)} onToggle={() => toggle(ev.id)} />
            ))
          )}
        </div>
      </div>
    </PageWrapper>
  );
}
