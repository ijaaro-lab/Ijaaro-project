import { useCallback, useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export type Lang = "en" | "so";

const STORAGE_KEY = "ijaaro-lang";
const EVENT = "ijaaro-lang-change";

function readLang(): Lang {
  if (typeof window === "undefined") return "en";
  try {
    return localStorage.getItem(STORAGE_KEY) === "so" ? "so" : "en";
  } catch {
    return "en";
  }
}

/** Shared EN / SO preference for public pages (persisted, synced across components). */
export function useLang(): [Lang, (lang: Lang) => void] {
  const [lang, setLangState] = useState<Lang>(() => readLang());

  useEffect(() => {
    const sync = () => setLangState(readLang());
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* ignore */
    }
    setLangState(next);
    window.dispatchEvent(new Event(EVENT));
  }, []);

  return [lang, setLang];
}

/** Pick the string for the active language. */
export function tr<T>(lang: Lang, en: T, so: T): T {
  return lang === "so" ? so : en;
}

export function LangToggle({ className }: { className?: string }) {
  const [lang, setLang] = useLang();
  return (
    <div
      role="group"
      aria-label="Language"
      className={cn(
        "inline-flex h-9 items-center rounded-full border border-border bg-card p-1 text-[11px] font-bold dark:border-white/10 dark:bg-white/5",
        className,
      )}
    >
      {(["en", "so"] as const).map((code) => (
        <button
          key={code}
          type="button"
          onClick={() => setLang(code)}
          aria-pressed={lang === code}
          className={cn(
            "h-7 rounded-full px-2.5 uppercase transition-colors",
            lang === code
              ? "bg-brand-navy text-white dark:bg-white/15"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {code}
        </button>
      ))}
    </div>
  );
}
