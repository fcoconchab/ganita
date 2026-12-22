// La grilla 4 × 4 del cuadrado mágico: la usan el show, sus visuales, las preguntas y la tarjeta de Shows.
import type { CSSProperties, ReactNode } from "react";
import { BASE, PATH, groupOf, stepTo, type MagicBoard } from "../core/magico";

export interface MagicCell {
  v?: ReactNode;
  /** número del recorrido, en chico en la esquina */
  ghost?: ReactNode;
  cls?: string;
  style?: CSSProperties;
  label?: string;
}

interface Props {
  cells: MagicCell[];
  onTap?: (k: number) => void;
  /** cada casilla con el color de su grupo del recorrido */
  tint?: boolean;
  label?: string;
  className?: string;
  children?: ReactNode;
}

export function MagicGrid({ cells, onTap, tint, label, className = "", children }: Props) {
  return (
    <div className={`mg-grid num${tint ? " mg-is-tint" : ""} ${className}`} role={onTap ? "group" : "img"} aria-label={label ?? "Cuadrado de 4 por 4"}>
      {children}
      {cells.map((c, k) => {
        const cls = `mg-cell g${groupOf(BASE[k]) + 1}${c.cls ? ` ${c.cls}` : ""}`;
        const inner = <>{c.ghost !== undefined && <small>{c.ghost}</small>}{c.v !== undefined && c.v !== null && <span className="mg-v">{c.v}</span>}</>;
        return onTap
          ? <button key={k} className={cls} style={c.style} aria-label={c.label ?? `Fila ${Math.floor(k / 4) + 1}, columna ${(k % 4) + 1}`} onPointerDown={(e) => { e.preventDefault(); onTap(k); }}>{inner}</button>
          : <span key={k} className={cls} style={c.style}>{inner}</span>;
      })}
    </div>
  );
}

const xy = (k: number) => [(k % 4) + 0.5, Math.floor(k / 4) + 0.5];

/** El camino dibujado sobre la grilla, desde la casilla `from` hasta la `to` del recorrido (1 a 16), un color por grupo. */
export function MagicPath({ to, from = 1, draw = false, delay = 0, every = 0.18 }: { to: number; from?: number; draw?: boolean; delay?: number; every?: number }) {
  const segs: { b: number; d: string }[] = [];
  for (let b = Math.max(2, from + 1); b <= to; b++) {
    if ((b - 1) % 4 === 0) continue; // de un grupo a otro no hay camino: se parte de nuevo
    const s = stepTo(b), [x0, y0] = xy(PATH[b - 2]), [x1, y1] = xy(PATH[b - 1]);
    segs.push({
      b,
      d: s.wrap ? `M ${x0} ${y0} l ${s.dc * 0.62} ${s.dr * 0.62} M ${x1 - s.dc * 0.62} ${y1 - s.dr * 0.62} L ${x1} ${y1}` : `M ${x0} ${y0} L ${x1} ${y1}`,
    });
  }
  return (
    <svg className={`mg-path${draw ? " draw" : ""}`} viewBox="0 0 4 4" aria-hidden="true">
      {segs.map(({ b, d }) => <path key={b} className={`g${groupOf(b) + 1}`} d={d} pathLength={1} style={draw ? { animationDelay: `${delay + (b - from) * every}s` } : undefined} />)}
    </svg>
  );
}

/** Lo que se va escribiendo en la casilla marcada. */
export interface BoardFill { text: string; status: "ask" | "ok" | "bad" }

/** La grilla de una pregunta: se responde adentro de la casilla marcada. Al fallar (`.stage.bad`) aparece el recorrido entero en chico. */
export function MagicBoardView({ board, fill }: { board: MagicBoard; fill?: BoardFill }) {
  return (
    <MagicGrid
      className="mg-is-ask" tint
      label={`Casilla marcada: fila ${Math.floor(board.hole / 4) + 1}, columna ${(board.hole % 4) + 1}`}
      cells={BASE.map((b, k) => ({
        v: k === board.hole ? fill?.text || "?" : board.values[k],
        ghost: b,
        cls: [k === board.hole ? `mg-is-hole${fill?.status === "ok" ? " mg-is-ok" : fill?.status === "bad" ? " mg-is-no" : ""}` : "", board.values[k] !== null ? "mg-is-fixed" : "", board.ghosts.includes(b) ? "" : "mg-is-hid"].filter(Boolean).join(" "),
      }))}
    />
  );
}
