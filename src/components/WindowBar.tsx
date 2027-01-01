import { useEffect, useState } from "react";
import { isTauri } from "@tauri-apps/api/core";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { Copy, Minus, Square, X } from "lucide-react";
import { useT } from "../i18n/useT";

/** The window has no system title bar on Windows, see tauri.windows.conf.json */
export const HAS_WINDOW_BAR = isTauri() && navigator.userAgent.includes("Windows");

const BUTTON = "w-[46px] h-full flex items-center justify-center transition-colors duration-100";

/** Moves the window and holds its buttons. */
export function WindowBar() {
  const t = useT();
  const [maximized, setMaximized] = useState(false);

  useEffect(() => {
    const win = getCurrentWindow();
    const update = () => win.isMaximized().then(setMaximized);
    update();
    const unlisten = win.onResized(update);
    return () => { unlisten.then((off) => off()); };
  }, []);

  const win = getCurrentWindow();
  return (
    <div data-tauri-drag-region className="h-8 flex-shrink-0 flex justify-end" style={{ color: "var(--v2)" }}>
      <button className={`${BUTTON} hover:bg-[var(--bg-4)]`} aria-label={t.window.minimize} onClick={() => win.minimize()}>
        <Minus size={14} />
      </button>
      <button
        className={`${BUTTON} hover:bg-[var(--bg-4)]`}
        aria-label={maximized ? t.window.restore : t.window.maximize}
        onClick={() => win.toggleMaximize()}
      >
        {maximized ? <Copy size={12} className="-scale-x-100" /> : <Square size={12} />}
      </button>
      <button className={`${BUTTON} hover:bg-[#c42b1c] hover:text-white`} aria-label={t.window.close} onClick={() => win.close()}>
        <X size={15} />
      </button>
    </div>
  );
}
