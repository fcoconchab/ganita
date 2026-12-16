// Baja la UF y el dólar del día (hito 3) y los deja vigentes para los generadores.
// Sin conexión, o si mindicador.cl no responde, queda el último valor guardado (o el que trae la app).
import { useCallback, useEffect, useRef, useState } from "react";
import {
  DEFAULT_RATES, MINDICADOR_DOLAR_URL, MINDICADOR_URL, RATES_KEY,
  parseMindicador, parseSerie, parseStored, setRates, shouldRefresh, type Rates,
} from "../core/indicadores";

const TIMEOUT_MS = 8000;

function loadStored(): Rates {
  try {
    return parseStored(localStorage.getItem(RATES_KEY)) ?? DEFAULT_RATES;
  } catch {
    return DEFAULT_RATES;
  }
}

function store(r: Rates) {
  try {
    localStorage.setItem(RATES_KEY, JSON.stringify(r));
  } catch {
    /* sin espacio o modo privado: igual quedan vigentes en memoria */
  }
}

async function getJson(url: string): Promise<unknown> {
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, { signal: c.signal, cache: "no-store" });
    if (!res.ok) throw new Error(String(res.status));
    return await res.json();
  } finally {
    clearTimeout(t);
  }
}

export type RatesState = "listo" | "bajando" | "fallo";

/** Valores vigentes, estado de la descarga y una función para reintentar. */
export function useRates() {
  const [rates, setLocal] = useState<Rates>(() => {
    const r = loadStored();
    setRates(r);
    return r;
  });
  const [state, setState] = useState<RatesState>("listo");
  const busy = useRef(false);

  const refresh = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setState("bajando");
    try {
      const now = Date.now();
      const r = parseMindicador(await getJson(MINDICADOR_URL), now);
      if (!r) throw new Error("respuesta inválida");
      // la curva de 30 días es un extra: si falla, se queda la anterior
      let serie = loadStored().serie;
      try { const s = parseSerie(await getJson(MINDICADOR_DOLAR_URL)); if (s.length > 1) serie = s; } catch { /* sigue sin curva nueva */ }
      const next: Rates = { ...r, ...(serie?.length ? { serie } : {}) };
      store(next);
      setRates(next);
      setLocal(next);
      setState("listo");
    } catch {
      setState("fallo");
    } finally {
      busy.current = false;
    }
  }, []);

  useEffect(() => {
    if (shouldRefresh(rates, Date.now())) void refresh();
    // al volver a la app otro día, intenta de nuevo
    const onVis = () => { if (document.visibilityState === "visible" && shouldRefresh(loadStored(), Date.now())) void refresh(); };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refresh]);

  return { rates, state, refresh };
}
