import { useEffect, useRef, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "../store/useAppStore";
import { STANZAS } from "../constants/stanzas";
import { PageWrapper } from "../components/PageWrapper";
import { useT } from "../i18n/useT";
import { generateEvents } from "../utils/eventGenerator";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import { Play, Pause, Square, AlertTriangle, CheckCircle2, XCircle } from "lucide-react";

export function Monitor() {
  const {
    status, enabledStanzas, metrics, indexStats, connection, defaultEps,
    setStatus, addMetricPoint, updateIndexStats, addRecentEvents,
  } = useAppStore();
  const t = useT();
  const m = t.monitor;
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const latestEps = metrics.length ? metrics[metrics.length - 1].eps : 0;
  const [hecStatus, setHecStatus] = useState<{ ok: boolean; msg: string } | null>(null);

  useEffect(() => {
    if (status === "running") {
      timerRef.current = setInterval(async () => {
        // 1. Generate real events and send via HEC
        const batchSize = Math.max(1, Math.round(defaultEps / 10));
        const events = generateEvents(enabledStanzas, batchSize);

        if (events.length > 0 && connection.hecToken) {
          invoke("send_hec_events", {
            hecUrl:   connection.hecUrl,
            hecToken: connection.hecToken,
            verifySsl: connection.verifySsl,
            events,
          }).then((msg) => {
            setHecStatus({ ok: true, msg: String(msg) });
          }).catch((err) => {
            setHecStatus({ ok: false, msg: String(err) });
          });
        } else if (!connection.hecToken) {
          setHecStatus({ ok: false, msg: "HEC Token 未配置，请前往连接配置页面保存" });
        }

        // Store events for log preview
        if (events.length > 0) {
          addRecentEvents(events);
        }

        // 2. Update UI metrics
        const eps = parseFloat((events.length * 10).toFixed(1));
        addMetricPoint(eps);
        const map: Record<string, number> = {};
        STANZAS.filter(s => enabledStanzas.has(s.name)).forEach(s => {
          map[s.index] = (map[s.index] ?? 0) + Math.round(Math.random() * 5 + 1);
        });
        updateIndexStats(
          Object.entries(map).map(([index, e]) => ({ index, events: e * 60, eps: e }))
        );
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
      if (status === "stopped") setHecStatus(null);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [status, enabledStanzas, connection, defaultEps]);

  const canStart = enabledStanzas.size > 0 && status === "stopped";
  const canPause = status === "running" || status === "paused";
  const canStop  = status !== "stopped";

  const CustomTooltip = ({ active, payload }: any) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="v-card px-3 py-2 text-[12px] font-mono" style={{ borderColor: "var(--border-2)" }}>
        <p className="text-v-blue font-semibold">{payload[0].value} eps</p>
        <p style={{ color: "var(--v3)" }}>{payload[0].payload.time}</p>
      </div>
    );
  };

  return (
    <PageWrapper>
      <div className="flex flex-col h-full p-8 gap-5">
        {/* Header + Controls */}
        <div className="flex items-start justify-between">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-widest mb-1" style={{ color: "var(--v3)" }}>
              {m.category}
            </p>
            <h1 className="text-2xl font-semibold tracking-tight" style={{ color: "var(--v1)" }}>{m.title}</h1>
          </div>
          <div className="flex items-center gap-2 mt-1">
            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
              onClick={() => canStart && setStatus("running")} disabled={!canStart}
              className="v-btn v-btn-primary">
              <Play size={12} />{m.start}
            </motion.button>
            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
              onClick={() => setStatus(status === "paused" ? "running" : "paused")} disabled={!canPause}
              className="v-btn v-btn-secondary">
              <Pause size={12} />{status === "paused" ? m.resume : m.pause}
            </motion.button>
            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
              onClick={() => setStatus("stopped")} disabled={!canStop}
              className="v-btn v-btn-ghost">
              <Square size={12} />{m.stop}
            </motion.button>
          </div>
        </div>

        {/* Warning */}
        <AnimatePresence>
          {enabledStanzas.size === 0 && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="flex items-center gap-2.5 px-4 py-3 rounded-xl text-[12px] font-mono"
              style={{ background: "rgba(245,166,35,0.06)", border: "1px solid rgba(245,166,35,0.2)", color: "#f5a623" }}>
              <AlertTriangle size={13} />
              {m.noLogTypes}
            </motion.div>
          )}
        </AnimatePresence>

        {/* HEC status */}
        <AnimatePresence>
          {hecStatus && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="flex items-start gap-2.5 px-4 py-3 rounded-xl text-[12px] font-mono break-all"
              style={hecStatus.ok
                ? { background: "rgba(0,204,136,0.06)", border: "1px solid rgba(0,204,136,0.2)", color: "#00CC88" }
                : { background: "rgba(255,51,51,0.06)",  border: "1px solid rgba(255,51,51,0.2)",  color: "#ff6666" }
              }>
              {hecStatus.ok
                ? <CheckCircle2 size={13} className="flex-shrink-0 mt-0.5" />
                : <XCircle      size={13} className="flex-shrink-0 mt-0.5" />
              }
              HEC: {hecStatus.msg}
            </motion.div>
          )}
        </AnimatePresence>

        {/* EPS hero */}
        <div className="v-card p-5 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-mono tracking-widest uppercase mb-2" style={{ color: "var(--v3)" }}>
              {m.epsLabel}
            </p>
            <div className="flex items-end gap-2">
              <motion.p key={Math.floor(latestEps)} initial={{ opacity: 0.6, y: 4 }} animate={{ opacity: 1, y: 0 }}
                className="text-4xl font-semibold font-mono text-v-blue tabular-nums">
                {latestEps.toFixed(1)}
              </motion.p>
              <span className="text-[13px] font-mono mb-1" style={{ color: "var(--v3)" }}>eps</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className={status === "running" ? "dot-amber" : "dot-gray"} />
            <span className="text-[12px] font-mono capitalize" style={{ color: "var(--v3)" }}>
              {status === "running" ? m.running : status === "paused" ? m.paused : m.stopped}
            </span>
          </div>
        </div>

        {/* Chart */}
        <div className="v-card p-5 flex-1 min-h-0">
          <p className="text-[10px] font-mono tracking-widest uppercase mb-4" style={{ color: "var(--v3)" }}>
            {m.epsHistory}
          </p>
          {metrics.length > 1 ? (
            <ResponsiveContainer width="100%" height="85%">
              <AreaChart data={metrics} margin={{ top: 4, right: 8, left: -24, bottom: 0 }}>
                <defs>
                  <linearGradient id="epsGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%"   stopColor="#0070F3" stopOpacity={0.25} />
                    <stop offset="100%" stopColor="#0070F3" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="2 4" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="time" tick={{ fill: "var(--v4)", fontSize: 10, fontFamily: "Geist Mono" }}
                  axisLine={false} tickLine={false} interval="preserveStartEnd" />
                <YAxis tick={{ fill: "var(--v4)", fontSize: 10, fontFamily: "Geist Mono" }}
                  axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="eps" stroke="#0070F3" strokeWidth={1.5}
                  fill="url(#epsGrad)" dot={false}
                  activeDot={{ r: 3, fill: "#0070F3", strokeWidth: 0 }} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-full">
              <p className="text-[12px] font-mono" style={{ color: "var(--v4)" }}>
                {status === "running" ? m.collecting : m.startToSee}
              </p>
            </div>
          )}
        </div>

        {/* Per-index stats */}
        <AnimatePresence>
          {indexStats.length > 0 && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }} className="v-card p-4">
              <p className="text-[10px] font-mono tracking-widest uppercase mb-3" style={{ color: "var(--v3)" }}>
                {m.byIndex}
              </p>
              <div className="flex flex-wrap gap-2">
                {indexStats.map(s => (
                  <div key={s.index} className="flex items-center gap-2 px-3 py-1.5 rounded-lg border"
                    style={{ background: "var(--bg-3)", borderColor: "var(--border)" }}>
                    <span className="text-[11px] font-mono" style={{ color: "var(--v3)" }}>{s.index}</span>
                    <span className="text-[12px] font-mono font-semibold text-v-blue">{s.eps}</span>
                    <span className="text-[10px] font-mono" style={{ color: "var(--v4)" }}>eps</span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </PageWrapper>
  );
}
