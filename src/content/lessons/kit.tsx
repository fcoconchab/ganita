// Piezas comunes de los visuales animados de las lecciones.
import { type CSSProperties, useEffect, useState } from "react";

/** `go` pasa a true después de `delay` ms; `replay` vuelve a empezar la animación. */
export function useReplay(delay = 350) {
  const [go, setGo] = useState(false);
  const [n, setN] = useState(0);
  useEffect(() => {
    setGo(false);
    const t = setTimeout(() => setGo(true), delay);
    return () => clearTimeout(t);
  }, [n, delay]);
  return { go, replay: () => setN((x) => x + 1), n };
}

export const Replay = ({ onClick }: { onClick: () => void }) => <button className="replay" onClick={onClick}>Repetir</button>;

/** Aparece desde abajo con retraso `d` (segundos). */
export const rise = (go: boolean, d: number): CSSProperties => ({
  opacity: go ? 1 : 0, transform: go ? "none" : "translateY(8px)", transition: `opacity .45s ${d}s, transform .45s var(--ease) ${d}s`,
});
export const fade = (go: boolean, d: number): CSSProperties => ({ opacity: go ? 1 : 0, transition: `opacity .4s ${d}s` });

export const ACC: CSSProperties = { color: "var(--accent)" };
export const GOOD: CSSProperties = { color: "var(--good)" };

