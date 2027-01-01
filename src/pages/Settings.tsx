import { motion } from "framer-motion";
import { useAppStore } from "../store/useAppStore";
import { useT } from "../i18n/useT";
import { PageWrapper } from "../components/PageWrapper";
import { Sun, Moon, Globe, Zap, Info } from "lucide-react";
import clsx from "clsx";

const container = { hidden: {}, show: { transition: { staggerChildren: 0.07 } } };
const item      = { hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0, transition: { duration: 0.2 } } };

export function Settings() {
  const {
    theme, language, defaultEps, autoStart,
    setTheme, setLanguage, setDefaultEps, setAutoStart,
  } = useAppStore();
  const t = useT();
  const s = t.settings;

  return (
    <PageWrapper>
      <div className="p-8 max-w-xl">
        {/* Header */}
        <div className="mb-7">
          <p className="text-[11px] font-mono uppercase tracking-widest mb-1" style={{ color: "var(--v3)" }}>
            {s.category}
          </p>
          <h1 className="text-2xl font-semibold tracking-tight" style={{ color: "var(--v1)" }}>
            {s.title}
          </h1>
          <p className="text-[13px] mt-1" style={{ color: "var(--v3)" }}>{s.subtitle}</p>
        </div>

        <motion.div variants={container} initial="hidden" animate="show" className="space-y-3">

          {/* ── Appearance ─────────────────────────────── */}
          <motion.section variants={item} className="v-card overflow-hidden">
            <SectionHeader icon={<Sun size={13} />} label={s.appearance} />
            <div className="px-6 py-5 space-y-4">
              <Row label={s.themeLabel} desc={theme === "dark" ? s.dark : s.light}>
                <div className="seg-group">
                  <button
                    className={clsx("seg-btn flex items-center gap-1.5", theme === "dark" && "active")}
                    onClick={() => setTheme("dark")}
                  >
                    <Moon size={11} />
                    {s.dark}
                  </button>
                  <button
                    className={clsx("seg-btn flex items-center gap-1.5", theme === "light" && "active")}
                    onClick={() => setTheme("light")}
                  >
                    <Sun size={11} />
                    {s.light}
                  </button>
                </div>
              </Row>

            </div>
          </motion.section>

          {/* ── Language ───────────────────────────────── */}
          <motion.section variants={item} className="v-card overflow-hidden">
            <SectionHeader icon={<Globe size={13} />} label={s.language} />
            <div className="px-6 py-5">
              <Row label={s.language} desc={language === "zh" ? "简体中文" : "English (US)"}>
                <div className="seg-group">
                  <button
                    className={clsx("seg-btn", language === "zh" && "active")}
                    onClick={() => setLanguage("zh")}
                  >
                    {s.chinese}
                  </button>
                  <button
                    className={clsx("seg-btn", language === "en" && "active")}
                    onClick={() => setLanguage("en")}
                  >
                    {s.english}
                  </button>
                </div>
              </Row>
            </div>
          </motion.section>

          {/* ── Generation ─────────────────────────────── */}
          <motion.section variants={item} className="v-card overflow-hidden">
            <SectionHeader icon={<Zap size={13} />} label={s.generation} />
            <div className="px-6 py-5 space-y-5">
              <Row label={s.defaultEps} desc={`${defaultEps} eps`}>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min={10} max={1000} step={10}
                    value={defaultEps}
                    onChange={e => setDefaultEps(Number(e.target.value))}
                    className="w-32 accent-v-blue"
                  />
                  <span className="text-[13px] font-mono w-10 text-right" style={{ color: "var(--v2)" }}>
                    {defaultEps}
                  </span>
                </div>
              </Row>

              <Row label={s.autoStart} desc="">
                <button
                  onClick={() => setAutoStart(!autoStart)}
                  className={clsx(
                    "relative w-10 h-5 rounded-full transition-colors duration-200 flex-shrink-0",
                    autoStart ? "bg-v-blue" : "bg-[var(--bg-4)]"
                  )}
                  style={{ border: "1px solid var(--border-3)" }}
                >
                  <motion.span
                    className="absolute top-0.5 w-3.5 h-3.5 rounded-full bg-white shadow"
                    animate={{ left: autoStart ? "calc(100% - 18px)" : "2px" }}
                    transition={{ type: "spring", stiffness: 500, damping: 35 }}
                  />
                </button>
              </Row>
            </div>
          </motion.section>

          {/* ── About ──────────────────────────────────── */}
          <motion.section variants={item} className="v-card overflow-hidden">
            <SectionHeader icon={<Info size={13} />} label={s.about} />
            <div className="px-6 py-5 space-y-3">
              {[
                { k: s.product, v: "Event Builder For Splunk" },
                { k: s.desc,    v: s.descValue },
              ].map(({ k, v }) => (
                <div key={k} className="flex items-start justify-between gap-4">
                  <span className="text-[12px] font-mono" style={{ color: "var(--v3)" }}>{k}</span>
                  <span className="text-[12px] font-mono text-right" style={{ color: "var(--v2)" }}>{v}</span>
                </div>
              ))}
              <div className="flex items-start justify-between gap-4">
                <span className="text-[12px] font-mono" style={{ color: "var(--v3)" }}>{s.author}</span>
                <a
                  href="https://reallysec.com"
                  target="_blank"
                  rel="noreferrer"
                  className="text-[12px] font-mono text-right transition-opacity hover:opacity-70"
                  style={{ color: "#0070F3" }}
                >
                  Reallysec
                </a>
              </div>
              <div className="flex items-start justify-between gap-4">
                <span className="text-[12px] font-mono" style={{ color: "var(--v3)" }}>{s.version}</span>
                <span className="text-[12px] font-mono text-right" style={{ color: "var(--v2)" }}>2.0.2</span>
              </div>
            </div>
          </motion.section>

        </motion.div>
      </div>
    </PageWrapper>
  );
}

/* ── Sub-components ──────────────────────────────────── */

function SectionHeader({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div
      className="flex items-center gap-2 px-6 py-3.5 border-b"
      style={{ borderColor: "var(--border)", background: "var(--bg-2)" }}
    >
      <span style={{ color: "var(--v3)" }}>{icon}</span>
      <span className="text-[11px] font-mono uppercase tracking-widest" style={{ color: "var(--v3)" }}>
        {label}
      </span>
    </div>
  );
}

function Row({
  label, desc, children,
}: { label: string; desc: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="min-w-0">
        <p className="text-[13px] font-medium" style={{ color: "var(--v1)" }}>{label}</p>
        {desc && (
          <p className="text-[11px] font-mono mt-0.5" style={{ color: "var(--v3)" }}>{desc}</p>
        )}
      </div>
      <div className="flex-shrink-0">{children}</div>
    </div>
  );
}

