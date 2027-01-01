import type { CommandError } from "../types";
import type { Lang } from "../i18n/translations";
import { TRANSLATIONS } from "../i18n/translations";

/** Text for an error returned by a backend command, in the given language. */
export function describeError(err: unknown, language: Lang): string {
  const text = TRANSLATIONS[language].connection;
  if (typeof err !== "object" || err === null || !("kind" in err)) return String(err);
  const { kind, detail } = err as CommandError;
  if (kind === "rejected") return `${text.rejected} (${detail})`;
  const msg = `${text.connectFailed}: ${detail}`;
  return kind === "connectVerified" ? `${msg}. ${text.certHint}` : msg;
}
