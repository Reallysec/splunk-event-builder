import { useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { motion } from "framer-motion";
import { useAppStore } from "../store/useAppStore";
import { PageWrapper } from "../components/PageWrapper";
import { useT } from "../i18n/useT";
import { Eye, EyeOff, Loader2, CheckCircle2, XCircle } from "lucide-react";
import clsx from "clsx";

const item = { hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } };
const container = { hidden: {}, show: { transition: { staggerChildren: 0.07 } } };

export function Connection() {
  const { connection, isConnected, connectionError, saveConnection, setConnected } = useAppStore();
  const t = useT();
  const c = t.connection;

  // Local draft — initialized from persisted store values
  const [draft, setDraft] = useState({ ...connection });
  const [showToken,    setShowToken]    = useState(false);
  const [showHecToken, setShowHecToken] = useState(false);
  const [testing, setTesting] = useState(false);
  const [saved,   setSaved]   = useState(false);

  function patch(field: Partial<typeof draft>) {
    setDraft(d => ({ ...d, ...field }));
  }

  async function handleTest() {
    setTesting(true);
    try {
      await invoke("test_splunk_connection", { url: draft.splunkUrl, token: draft.splunkToken, verifySsl: draft.verifySsl });
      setConnected(true);
    } catch (err) {
      setConnected(false, String(err));
    } finally {
      setTesting(false);
    }
  }

  function handleSave() {
    saveConnection(draft);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <PageWrapper>
      <div className="p-8 max-w-xl">
        <div className="mb-7">
          <p className="text-[11px] font-mono uppercase tracking-widest mb-1" style={{ color: "var(--v3)" }}>
            {c.category}
          </p>
          <h1 className="text-2xl font-semibold tracking-tight" style={{ color: "var(--v1)" }}>{c.title}</h1>
          <p className="text-[13px] mt-1" style={{ color: "var(--v3)" }}>{c.subtitle}</p>
        </div>

        {/* Saved banner */}
        {saved && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }}
            className="flex items-start gap-3 px-4 py-3 rounded-xl mb-6 text-[12px] font-mono border"
            style={{ background: "rgba(0,112,243,0.06)", borderColor: "rgba(0,112,243,0.25)", color: "#0070F3" }}
          >
            <CheckCircle2 size={14} className="mt-0.5 flex-shrink-0" />
            <span>{c.connSaved}</span>
          </motion.div>
        )}

        {/* Test result banner */}
        {!saved && (isConnected || connectionError) && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }}
            className={clsx("flex items-start gap-3 px-4 py-3 rounded-xl mb-6 text-[12px] font-mono border")}
            style={isConnected
              ? { background: "rgba(0,204,136,0.06)", borderColor: "rgba(0,204,136,0.2)", color: "#00CC88" }
              : { background: "rgba(255,51,51,0.06)",  borderColor: "rgba(255,51,51,0.2)",  color: "#ff6666" }
            }
          >
            {isConnected
              ? <CheckCircle2 size={14} className="mt-0.5 flex-shrink-0" />
              : <XCircle      size={14} className="mt-0.5 flex-shrink-0" />
            }
            <span className="break-all">
              {isConnected ? c.connSuccess : connectionError}
            </span>
          </motion.div>
        )}

        <motion.div variants={container} initial="hidden" animate="show" className="space-y-3">
          {/* REST API */}
          <motion.section variants={item} className="v-card p-5">
            <div className="flex items-center justify-between mb-5">
              <div>
                <p className="text-[13px] font-medium" style={{ color: "var(--v1)" }}>{c.restApi}</p>
                <p className="text-[11px] font-mono mt-0.5" style={{ color: "var(--v3)" }}>port 8089</p>
              </div>
              <span className={isConnected ? "dot-green" : "dot-gray"} />
            </div>
            <div className="space-y-4">
              <Field label={c.splunkUrl}>
                <input className="v-input" value={draft.splunkUrl}
                  onChange={e => patch({ splunkUrl: e.target.value })}
                  placeholder="https://192.168.x.x:8089" />
              </Field>
              <Field label={c.apiToken}>
                <div className="relative">
                  <input className="v-input pr-10" type={showToken ? "text" : "password"}
                    value={draft.splunkToken}
                    onChange={e => patch({ splunkToken: e.target.value })}
                    placeholder="eyJra…" />
                  <button type="button" onClick={() => setShowToken(v => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 transition-colors"
                    style={{ color: "var(--v3)" }}>
                    {showToken ? <EyeOff size={13} /> : <Eye size={13} />}
                  </button>
                </div>
              </Field>
            </div>
          </motion.section>

          {/* HEC */}
          <motion.section variants={item} className="v-card p-5">
            <div className="mb-5">
              <p className="text-[13px] font-medium" style={{ color: "var(--v1)" }}>{c.hec}</p>
              <p className="text-[11px] font-mono mt-0.5" style={{ color: "var(--v3)" }}>port 8088</p>
            </div>
            <div className="space-y-4">
              <Field label={c.hecUrl}>
                <input className="v-input" value={draft.hecUrl}
                  onChange={e => patch({ hecUrl: e.target.value })}
                  placeholder="http://192.168.x.x:8088" />
              </Field>
              <Field label={c.hecToken}>
                <div className="relative">
                  <input className="v-input pr-10" type={showHecToken ? "text" : "password"}
                    value={draft.hecToken}
                    onChange={e => patch({ hecToken: e.target.value })}
                    placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx" />
                  <button type="button" onClick={() => setShowHecToken(v => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 transition-colors"
                    style={{ color: "var(--v3)" }}>
                    {showHecToken ? <EyeOff size={13} /> : <Eye size={13} />}
                  </button>
                </div>
              </Field>
            </div>
          </motion.section>

          {/* Applies to both REST API and HEC */}
          <motion.div variants={item} className="px-5 py-2">
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input type="checkbox" checked={draft.verifySsl}
                onChange={e => patch({ verifySsl: e.target.checked })}
                className="w-3.5 h-3.5 accent-v-blue rounded" />
              <span className="text-[12px]" style={{ color: "var(--v3)" }}>
                {c.verifySsl}
              </span>
            </label>
          </motion.div>

          {/* Action buttons */}
          <motion.div variants={item} className="flex gap-2.5">
            <button onClick={handleTest} disabled={testing || !draft.splunkToken}
              className="v-btn v-btn-secondary flex-1 justify-center py-2.5">
              {testing && <Loader2 size={13} className="animate-spin" />}
              {testing ? c.testing : c.testConnection}
            </button>
            <button onClick={handleSave} disabled={!draft.hecToken}
              className="v-btn v-btn-primary flex-1 justify-center py-2.5">
              {c.establish}
            </button>
          </motion.div>
        </motion.div>
      </div>
    </PageWrapper>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-[10px] font-mono tracking-widest uppercase mb-1.5"
             style={{ color: "var(--v3)" }}>
        {label}
      </label>
      {children}
    </div>
  );
}
