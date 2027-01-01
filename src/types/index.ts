export interface ConnectionConfig {
  splunkUrl: string;
  splunkToken: string;
  hecUrl: string;
  hecToken: string;
  verifySsl: boolean;
}

export interface Stanza {
  name: string;          // e.g. "linux_syslog.log"
  sourcetype: string;    // e.g. "syslog"
  index: string;         // e.g. "linux"
  category: string;      // e.g. "Linux"
  categoryIcon: string;  // emoji
}

export interface MetricPoint {
  time: string;
  eps: number;
}

export interface IndexStats {
  index: string;
  eps: number;
}

export interface CheckResult {
  ok: boolean;
  msg: string;
}

/** Error returned by the backend commands, see commands.rs */
export interface CommandError {
  kind: "connect" | "connectVerified" | "rejected";
  detail: string;
}

export type GeneratorStatus = "stopped" | "running" | "paused";

export interface RecentEvent {
  id: number;
  time: string;
  index: string;
  sourcetype: string;
  host: string;
  source: string;
  event: string;
}
