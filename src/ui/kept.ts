// Estado que sobrevive al salir y volver de una pantalla: al volver de una ficha se sigue donde se estaba.
// Vive en memoria mientras la app está abierta; no toca el progreso guardado.
import { useState } from "react";

const store = new Map<string, unknown>();

/** Como useState, pero recuerda el valor cuando la pantalla se desmonta y vuelve. */
export function useKept<T>(key: string, initial: T): [T, (v: T | ((prev: T) => T)) => void] {
  const [value, setValue] = useState<T>(() => (store.has(key) ? (store.get(key) as T) : initial));
  const set = (v: T | ((prev: T) => T)) => {
    const prev = store.has(key) ? (store.get(key) as T) : initial;
    const next = typeof v === "function" ? (v as (prev: T) => T)(prev) : v;
    store.set(key, next);
    setValue(next);
  };
  return [value, set];
}
