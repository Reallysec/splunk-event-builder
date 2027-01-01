import { useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { motion } from "framer-motion";
import type { CheckResult } from "../types";
import { useAppStore } from "../store/useAppStore";
import { PageWrapper } from "../components/PageWrapper";
import { useT } from "../i18n/useT";
import { describeError } from "../utils/describeError";
import { Eye, EyeOff, Loader2, CheckCircle2, XCircle } from "lucide-react";

const item = { hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } };
const container = { hidden: {}, show: { transition: { staggerChildren: 0.07 } } };

export function Connection() {
  const { connection, restCheck, hecCheck, saveConnection, setChecks } = useAppStore();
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
    const check = (command: string, url: string, token: string): Promise<CheckResult | null> =>
      token
        ? invoke(command, { url, token, verifySsl: draft.verifySsl }).then(
            () => ({ ok: true, msg: c.connSuccess }),
            (err) => ({ ok: false, msg: describeError(err, useAppStore.getState().language) }),
          )
        : Promise.resolve(null);
    const [rest, hec] = await Promise.all([
      check("test_splunk_connection", draft.splunkUrl, draft.splunkToken),
      check("test_hec_connection", draft.hecUrl, draft.hecToken),
    ]);
    // Other settings may have been saved meanwhile, after leaving and reopening this page
    if (useAppStore.getState().connection === connection) setChecks(draft, rest, hec);
    setTesting(false);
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

        {/* Test results */}
        {!saved && (restCheck || hecCheck) && (
          <div className="space-y-2 mb-6" role="status">
            {restCheck && <CheckBanner label={c.restApi} result={restCheck} />}
            {hecCheck && <CheckBanner label="HEC" result={hecCheck} />}
          </div>
        )}

        <motion.div variants={container} initial="hidden" animate="show" className="space-y-3">
          {/* REST API */}
          <motion.section variants={item} className="v-card p-5">
            <div className="flex items-center justify-between mb-5">
              <div>
                <p className="text-[13px] font-medium" style={{ color: "var(--v1)" }}>{c.restApi}</p>
                <p className="text-[11px] font-mono mt-0.5" style={{ color: "var(--v3)" }}>port 8089</p>
              </div>
              <span className={dotClass(restCheck)} />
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
            <div className="flex items-center justify-between mb-5">
              <div>
                <p className="text-[13px] font-medium" style={{ color: "var(--v1)" }}>{c.hec}</p>
                <p className="text-[11px] font-mono mt-0.5" style={{ color: "var(--v3)" }}>port 8088</p>
              </div>
              <span className={dotClass(hecCheck)} />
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
            <button onClick={handleTest} disabled={testing || (!draft.splunkToken && !draft.hecToken)}
              className="v-btn v-btn-secondary flex-1 justify-center py-2.5">
              {testing && <Loader2 size={13} className="animate-spin" />}
              {testing ? c.testing : c.testConnection}
            </button>
            <button onClick={handleSave} disabled={testing || !draft.hecToken}
              className="v-btn v-btn-primary flex-1 justify-center py-2.5">
              {c.establish}
            </button>
          </motion.div>
        </motion.div>
      </div>
    </PageWrapper>
  );
}

function dotClass(result: CheckResult | null) {
  return result === null ? "dot-gray" : result.ok ? "dot-green" : "dot-red";
}

function CheckBanner({ label, result }: { label: string; result: CheckResult }) {
  const Icon = result.ok ? CheckCircle2 : XCircle;
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }}
      className="flex items-start gap-3 px-4 py-3 rounded-xl text-[12px] font-mono border"
      style={result.ok
        ? { background: "rgba(0,204,136,0.06)", borderColor: "rgba(0,204,136,0.2)", color: "#00CC88" }
        : { background: "rgba(255,51,51,0.06)",  borderColor: "rgba(255,51,51,0.2)",  color: "#ff6666" }
      }
    >
      <Icon size={14} className="mt-0.5 flex-shrink-0" />
      <span className="break-all">{label}: {result.msg}</span>
    </motion.div>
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
