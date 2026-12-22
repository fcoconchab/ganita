// Anillo de la escalera: 5 segmentos (Aprendida, Fijada, Fluida, Automática, Máquina) alrededor del ícono de la técnica.
import type { CSSProperties } from "react";
import { iconFont } from "./text";

/** Color de cada peldaño, de los tokens de rangos. */
export const STEP_COLOR = ["var(--r-aprendiz)", "color-mix(in srgb, var(--r-fluido) 55%, var(--r-aprendiz))", "var(--r-fluido)", "var(--r-automatico)", "var(--r-maquina)"];

const GAP = 7; // grados entre segmentos

function arc(cx: number, cy: number, r: number, a0: number, a1: number) {
  const p = (a: number) => [cx + r * Math.sin((a * Math.PI) / 180), cy - r * Math.cos((a * Math.PI) / 180)];
  const [x0, y0] = p(a0), [x1, y1] = p(a1);
  return `M ${x0.toFixed(2)} ${y0.toFixed(2)} A ${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
}

interface Props {
  /** 0 a 5 segmentos pintados */
  level: number;
  icon: string;
  size?: number;
  fading?: boolean;
  locked?: boolean;
  /** el nodo donde sigues: borde de acento */
  current?: boolean;
}

export function Ring({ level, icon, size = 56, fading, locked, current }: Props) {
  const c = size / 2, r = c - 3, sw = size > 70 ? 5 : 4;
  const fontSize = iconFont(icon, size * 0.7, size * 0.34);
  return (
    <span className={`lring${fading ? " fade" : ""}${locked ? " locked" : ""}${current ? " current" : ""}`} style={{ width: size, height: size } as CSSProperties}>
      <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} aria-hidden="true">
        {[0, 1, 2, 3, 4].map((k) => (
          <path
            key={k}
            d={arc(c, c, r, k * 72 + GAP / 2, (k + 1) * 72 - GAP / 2)}
            fill="none"
            strokeWidth={sw}
            strokeLinecap="round"
            stroke={k < level ? STEP_COLOR[k] : "var(--line)"}
          />
        ))}
      </svg>
      <b style={{ fontSize }}>{icon}</b>
    </span>
  );
}
