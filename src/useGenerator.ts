import { useEffect, useRef } from "react";
import { invoke } from "@tauri-apps/api/core";
import { useAppStore } from "./store/useAppStore";
import { TRANSLATIONS } from "./i18n/translations";
import { generateEvents } from "./utils/eventGenerator";
import { describeError } from "./utils/describeError";

const TICK_MS = 1000;
// Skip new batches when Splunk answers this much slower than we send.
const MAX_IN_FLIGHT = 5;
// The event log shows a few events of each batch, so that it stays readable.
const PREVIEW_PER_BATCH = 10;

// Timers in a page are slowed down while its window is hidden; worker timers are not.
function startTicker(onTick: () => void) {
  const url = URL.createObjectURL(
    new Blob([`setInterval(() => postMessage(0), ${TICK_MS})`], { type: "text/javascript" })
  );
  const worker = new Worker(url);
  URL.revokeObjectURL(url);
  worker.onmessage = onTick;
  return () => worker.terminate();
}

/** Generates and sends events while status is "running". Mount once, above the routes. */
export function useGenerator() {
  const status = useAppStore((s) => s.status);
  const runId = useAppStore((s) => s.runId);
  // Outlive pause and stop: requests may still be pending then
  const inFlight = useRef(0);
  const lastBatchAt = useRef(0);

  useEffect(() => {
    if (status !== "running") return;

    let active = true;
    // Events Splunk accepted since the last tick, per index
    let accepted: Record<string, number> = {};

    function flush() {
      useAppStore.getState().recordSecond(accepted);
      accepted = {};
    }

    function sendBatch() {
      const s = useAppStore.getState();
      const text = TRANSLATIONS[s.language].monitor;
      if (inFlight.current >= MAX_IN_FLIGHT) {
        s.setHecStatus({ ok: false, msg: text.hecSlow });
        return;
      }

      const events = generateEvents(s.enabledStanzas, s.defaultEps);
      if (events.length === 0) return;
      lastBatchAt.current = Date.now();
      // Consecutive events come from different stanzas; a random start covers them all over time
      const start = Math.floor(Math.random() * Math.max(1, events.length - PREVIEW_PER_BATCH + 1));
      s.addRecentEvents(events.slice(start, start + PREVIEW_PER_BATCH));

      const { hecUrl, hecToken, verifySsl } = s.connection;
      if (!hecToken) {
        s.setHecStatus({ ok: false, msg: text.noHecToken });
        return;
      }

      inFlight.current++;
      invoke("send_hec_events", { hecUrl, hecToken, verifySsl, events })
        .then(() => {
          const now = useAppStore.getState();
          if (now.runId !== runId) return;
          now.addSentEvents(events.length);
          events.forEach((e) => { accepted[e.index] = (accepted[e.index] ?? 0) + 1; });
          if (!active) flush(); // answered after pause or stop, no tick will pick it up
          if (now.status !== "stopped") {
            const msg = TRANSLATIONS[now.language].monitor.sent.replace("{n}", String(events.length));
            now.setHecStatus({ ok: true, msg });
          }
        })
        .catch((err) => {
          const now = useAppStore.getState();
          if (now.runId === runId && now.status !== "stopped") {
            now.setHecStatus({ ok: false, msg: describeError(err, now.language) });
          }
        })
        .finally(() => { inFlight.current--; });
    }

    // Resuming within the same second must not send a second batch
    if (Date.now() - lastBatchAt.current >= TICK_MS) sendBatch();
    const stopTicker = startTicker(() => {
      flush();
      sendBatch();
    });

    return () => {
      active = false;
      stopTicker();
      if (useAppStore.getState().runId === runId && Object.keys(accepted).length > 0) flush();
    };
  }, [status, runId]);
}
