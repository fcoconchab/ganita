// Qué versión está abierta y si es la última publicada. El build deja el mismo sello en la app y en version.json (vite.config.ts).
import { useCallback, useEffect, useState } from "react";

declare const __BUILD__: number;
/** Momento en que se armó la versión que está abierta. */
export const BUILD: number = typeof __BUILD__ === "number" ? __BUILD__ : 0;

/** al-dia: es la última · nueva: hay otra publicada · sin-red: no se pudo comprobar */
export type VersionState = "mirando" | "al-dia" | "nueva" | "sin-red";

export function useVersion() {
  const [state, setState] = useState<VersionState>("mirando");
  useEffect(() => {
    let on = true;
    fetch("./version.json", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((v: { build?: unknown }) => { if (on) setState(typeof v.build !== "number" ? "sin-red" : v.build > BUILD ? "nueva" : "al-dia"); })
      .catch(() => { if (on) setState("sin-red"); });
    return () => { on = false; };
  }, []);
  /** Trae la última: la página siempre se pide primero a la red (public/sw.js). */
  const update = useCallback(() => {
    void navigator.serviceWorker?.getRegistration().then((reg) => reg?.update()).catch(() => {}).finally(() => window.location.reload());
    if (!navigator.serviceWorker) window.location.reload();
  }, []);
  return { state, update };
}
