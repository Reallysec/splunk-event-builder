import { NavLink } from "react-router-dom";
import { motion } from "framer-motion";
import { LayoutGrid, Plug2, SlidersHorizontal, Activity, Settings, ScrollText } from "lucide-react";
import { useAppStore } from "../store/useAppStore";
import { useT } from "../i18n/useT";
import clsx from "clsx";
import { HAS_WINDOW_BAR, WindowBar } from "./WindowBar";

export function Layout({ children }: { children: React.ReactNode }) {
  const { isConnected, status } = useAppStore();
  const t = useT();

  const NAV = [
    { to: "/",           icon: LayoutGrid,       label: t.nav.dashboard  },
    { to: "/connection", icon: Plug2,             label: t.nav.connection },
    { to: "/logs",       icon: SlidersHorizontal, label: t.nav.logTypes   },
    { to: "/monitor",    icon: Activity,          label: t.nav.monitor    },
    { to: "/eventlog",   icon: ScrollText,        label: t.nav.eventLog   },
    { to: "/settings",   icon: Settings,          label: t.nav.settings   },
  ];

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: "var(--bg)" }}>
      {/* ── Sidebar ──────────────────────────────────── */}
      <aside
        className="w-64 flex-shrink-0 flex flex-col border-r"
        style={{ background: "var(--sidebar-bg)", borderColor: "var(--border)" }}
      >
        {/* Brand */}
        <div data-tauri-drag-region className="h-14 px-5 flex items-center border-b" style={{ borderColor: "var(--border)" }}>
          <div className="flex items-center gap-2.5 pointer-events-none">
            <img src="/logo.svg" alt="logo" width={22} height={22} style={{ objectFit: "contain" }} />
            <span className="text-[13px] font-semibold tracking-tight whitespace-nowrap" style={{ color: "var(--v1)" }}>
              Splunk Event Builder
            </span>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-3 px-2">
          {NAV.map(({ to, icon: Icon, label }) => (
            <NavLink key={to} to={to} end={to === "/"}>
              {({ isActive }) => (
                <motion.div
                  className={clsx(
                    "relative flex items-center gap-2.5 px-3 py-[7px] rounded-lg text-[13px] mb-0.5 cursor-pointer transition-colors duration-150"
                  )}
                  style={{
                    color:      isActive ? "var(--v1)" : "var(--v3)",
                    background: isActive ? "var(--bg-3)" : "transparent",
                  }}
                  whileHover={{ x: 1 }}
                  transition={{ duration: 0.1 }}
                  onMouseEnter={(e) => {
                    if (!isActive) {
                      (e.currentTarget as HTMLElement).style.color = "var(--v2)";
                      (e.currentTarget as HTMLElement).style.background = "var(--bg-2)";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) {
                      (e.currentTarget as HTMLElement).style.color = "var(--v3)";
                      (e.currentTarget as HTMLElement).style.background = "transparent";
                    }
                  }}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeIndicator"
                      className="absolute left-0 top-1/2 -translate-y-1/2 w-[2px] h-4 bg-v-blue rounded-r-full"
                      transition={{ type: "spring", stiffness: 500, damping: 40 }}
                    />
                  )}
                  <Icon size={13} />
                  {label}
                </motion.div>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Footer status */}
        <div className="px-4 py-4 border-t space-y-2" style={{ borderColor: "var(--border)" }}>
          <div className="flex items-center gap-2">
            <span className={isConnected ? "dot-green" : "dot-gray"} />
            <span className="text-[11px] font-mono" style={{ color: "var(--v4)" }}>
              {isConnected ? t.settings.splunkConnected : t.settings.splunkDisconn}
            </span>
          </div>
          {status !== "stopped" && (
            <div className="flex items-center gap-2">
              <span className={status === "running" ? "dot-amber" : "dot-gray"} />
              <span className="text-[11px] font-mono" style={{ color: "var(--v4)" }}>
                {t.monitor[status]}
              </span>
            </div>
          )}
          <p className="text-[10px] font-mono pt-1" style={{ color: "var(--border-3)" }}>
            Event Builder For Splunk v2.1.0
          </p>
        </div>
      </aside>

      {/* ── Main ─────────────────────────────────────── */}
      <div className="flex-1 min-w-0 flex flex-col grid-bg">
        {HAS_WINDOW_BAR && <WindowBar />}
        <main className="flex-1 min-h-0 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
