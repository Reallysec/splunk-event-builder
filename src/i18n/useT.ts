import { useAppStore } from "../store/useAppStore";
import { TRANSLATIONS } from "./translations";

export function useT() {
  const language = useAppStore((s) => s.language);
  return TRANSLATIONS[language];
}
