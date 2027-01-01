import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAppStore } from "../store/useAppStore";
import { STANZAS } from "../constants/stanzas";
import { PageWrapper } from "../components/PageWrapper";
import { useT } from "../i18n/useT";
import { ArrowRight, CheckCircle2, Circle } from "lucide-react";

const container = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } };
const item = { hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0, transition: { duration: 0.2 } } };

export function Dashboard() {
  const { isConnected, enabledStanzas, status, totalEvents, metrics } = useAppStore();
  const navigate = useNavigate();
  const t = useT();
  const d = t.dashboard;
  const latestEps = status === "running" && metrics.length ? metrics[metrics.length - 1].eps : 0;

  const stats = [
    {
      label:  d.splunkStatus,
      value:  isConnected ? d.connected : d.disconnected,
      sub:    isConnected ? d.restApiHealthy : d.configureConn,
      dot:    isConnected ? "dot-green" : "dot-red",
      glow:   isConnected,
      action: () => navigate("/connection"),
    },
    {
      label:  d.logTypes,
      value:  `${enabledStanzas.size}`,
      sub:    `${d.of} ${STANZAS.length} ${d.selected}`,
      dot:    enabledStanzas.size > 0 ? "dot-green" : "dot-gray",
      glow:   false,
      action: () => navigate("/logs"),
    },
    {
      label:  d.currentEps,
      value:  latestEps.toFixed(1),
      sub:    d.eventsPerSec,
      dot:    status === "running" ? "dot-amber" : "dot-gray",
      glow:   false,
      action: () => navigate("/monitor"),
    },
    {
      label:  d.totalEvents,
      value:  totalEvents >= 1000 ? `${(totalEvents / 1000).toFixed(1)}k` : String(totalEvents),
      sub:    d.sinceLastStart,
      dot:    totalEvents > 0 ? "dot-amber" : "dot-gray",
      glow:   false,
      action: () => navigate("/eventlog"),
    },
  ];

  const steps = [
    { done: isConnected,             label: d.configConnection, to: "/connection" },
    { done: enabledStanzas.size > 0, label: d.selectLogTypes,   to: "/logs"       },
    { done: status === "running",    label: d.startGeneration,  to: "/monitor"    },
  ];

  return (
    <PageWrapper>
      <div className="p-8 h-full flex flex-col gap-6">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-widest mb-1" style={{ color: "var(--v3)" }}>
            {d.category}
          </p>
          <h1 className="text-2xl font-semibold tracking-tight" style={{ color: "var(--v1)" }}>
            {d.title}
          </h1>
        </div>

        <motion.div variants={container} initial="hidden" animate="show" className="grid grid-cols-4 gap-3">
          {stats.map((s) => (
            <motion.div key={s.label} variants={item}>
              <button
                onClick={s.action}
                className={`w-full text-left p-5 rounded-xl transition-all duration-200 ${s.glow ? "v-card-glow" : "v-card"}`}
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[10px] font-mono tracking-widest" style={{ color: "var(--v3)" }}>
                    {s.label}
                  </span>
                  <span className={s.dot} />
                </div>
                <p className="text-2xl font-semibold font-mono mb-1 text-v-blue tabular-nums">{s.value}</p>
                <p className="text-[11px]" style={{ color: "var(--v3)" }}>{s.sub}</p>
              </button>
            </motion.div>
          ))}
        </motion.div>

        <div className="grid grid-cols-2 gap-3 flex-1">
          <motion.div
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.28, duration: 0.2 }}
            className="v-card p-5"
          >
            <p className="text-[10px] font-mono tracking-widest uppercase mb-4" style={{ color: "var(--v3)" }}>
              {d.setupGuide}
            </p>
            <div className="space-y-1">
              {steps.map((step) => (
                <button
                  key={step.label}
                  onClick={() => navigate(step.to)}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors group text-left"
                  style={{ color: "var(--v2)" }}
                  onMouseEnter={e => (e.currentTarget.style.background = "var(--bg-4)")}
                  onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
                >
                  {step.done
                    ? <CheckCircle2 size={14} className="text-v-green flex-shrink-0" />
                    : <Circle       size={14} className="flex-shrink-0" style={{ color: "var(--v3)" }} />
                  }
                  <span className={`text-[13px] flex-1 ${step.done ? "line-through" : ""}`}
                        style={{ color: step.done ? "var(--v3)" : "var(--v2)" }}>
                    {step.label}
                  </span>
                  <ArrowRight size={12} className="opacity-0 group-hover:opacity-100 transition-opacity"
                              style={{ color: "var(--v4)" }} />
                </button>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.34, duration: 0.2 }}
            className="v-card p-5 flex flex-col"
          >
            <p className="text-[10px] font-mono tracking-widest uppercase mb-4" style={{ color: "var(--v3)" }}>
              {d.generator}
            </p>
            <div className="flex items-center gap-3 mb-5">
              <span className={status === "running" ? "dot-amber" : status === "paused" ? "dot-amber" : "dot-gray"} />
              <span className="text-[22px] font-semibold font-mono capitalize" style={{ color: "var(--v1)" }}>
                {status}
              </span>
            </div>
            <div className="mt-auto">
              <button onClick={() => navigate("/monitor")} className="v-btn v-btn-primary w-full justify-center">
                {d.openMonitor}
                <ArrowRight size={13} />
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </PageWrapper>
  );
}
