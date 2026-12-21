// Visuales animados de las tablas del 11 al 19 (Arsenal A2): decena + unidades y desde 20.
// Todas las cuentas que aparecen acá están verificadas en tests/tablas.test.ts.
import type { CSSProperties, ReactElement } from "react";
import { ACC, GOOD, Replay, fade, rise, useReplay } from "./kit";

const BIG = { fontSize: 34, display: "flex", gap: 10, alignItems: "baseline", justifyContent: "center" } as const;
const COL = { display: "flex", flexDirection: "column", alignItems: "center" } as const;

/** Trazo que se dibuja de punta a punta (largo aproximado `len`). */
const draw = (go: boolean, len: number, d: number, dur = 0.6): CSSProperties => ({
  strokeDasharray: len, strokeDashoffset: go ? 0 : len, transition: `stroke-dashoffset ${dur}s var(--ease) ${d}s`,
});

/**
 * Rejilla de `cols` × `rows` casillas de `u` px: una casilla por unidad del producto.
 * Las columnas aparecen de izquierda a derecha; desde `split` se pintan con el acento.
 */
function Cells({ go, cols, rows, u, split, at = 0 }: { go: boolean; cols: number; rows: number; u: number; split: number; at?: number }) {
  const pad = u * 0.12;
  const cells = [];
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      cells.push(
        <rect
          key={`${c}-${r}`}
          x={c * u + pad} y={r * u + pad} width={u - 2 * pad} height={u - 2 * pad} rx={u * 0.18}
          className={c < split ? "cel" : "cel acc"}
          style={fade(go, at + c * 0.045)}
        />,
      );
    }
  }
  return <>{cells}</>;
}

/** 14 × 7: el 14 se parte en 10 y 4 → 70 + 28 = 98. */
function A2Hook() {
  const { go, replay, n } = useReplay(250);
  return (
    <>
      <div key={n} className="num" style={{ ...COL, gap: 10 }}>
        <span className="eyebrow" style={rise(go, 0)}>14 × 7</span>
        <span className="small muted" style={rise(go, 0.3)}>14 = 10 + 4</span>
        <div style={{ ...BIG, ...rise(go, 0.7) }}><span>10 × 7</span><span className="muted">=</span><span>70</span></div>
        <div style={{ ...BIG, ...rise(go, 1.3) }}><span style={ACC}>4 × 7</span><span className="muted">=</span><span style={ACC}>28</span></div>
        <span style={{ fontSize: 50, ...GOOD, ...rise(go, 2.0) }}>98</span>
      </div>
      <Replay onClick={replay} />
    </>
  );
}

/** 14 columnas × 7 filas = 98 casillas: un bloque de 10 × 7 = 70 y una franja de 4 × 7 = 28. */
function A2Area() {
  const { go, replay, n } = useReplay(300);
  const u = 20, W = 14 * u, H = 7 * u, cut = 10 * u; // 280 × 140, corte en 200
  return (
    <>
      <svg key={n} className="area wide" viewBox="-30 -30 330 252" role="img" aria-label="14 por 7 es un bloque de 10 por 7, 70, y una franja de 4 por 7, 28: 98">
        <Cells go={go} cols={14} rows={7} u={u} split={10} />
        <rect x="0" y="0" width={cut} height={H} className="frame" style={fade(go, 0.7)} />
        <rect x={cut} y="0" width={W - cut} height={H} className="frame acc" style={fade(go, 0.9)} />
        <line x1={cut} y1="-8" x2={cut} y2={H + 8} className="cut" style={draw(go, 160, 1.0)} />
        <text x={cut / 2} y="-10" textAnchor="middle" className="lbl" style={fade(go, 0.4)}>10</text>
        <text x={cut + (W - cut) / 2} y="-10" textAnchor="middle" className="lbl acc" style={fade(go, 0.8)}>4</text>
        <text x="-10" y={H / 2 + 6} textAnchor="end" className="lbl">7</text>
        <text x={cut / 2} y={H + 28} textAnchor="middle" className="lbl strong" style={fade(go, 1.5)}>10 × 7 = 70</text>
        <text x={cut + (W - cut) / 2} y={H + 28} textAnchor="middle" className="lbl acc" style={fade(go, 1.9)}>4 × 7 = 28</text>
        <text x={W / 2} y={H + 72} textAnchor="middle" className="lbl big good" style={fade(go, 2.5)}>70 + 28 = 98</text>
      </svg>
      <Replay onClick={replay} />
    </>
  );
}

/** 19 × 7: un rectángulo de 20 × 7 = 140 al que le sobra una columna de 1 × 7 = 7 → 133. Y 18 × 7 = 140 − 14. */
function A2Rule() {
  const { go, replay, n } = useReplay(300);
  const u = 14, W = 20 * u, H = 7 * u, cut = 19 * u; // 280 × 98, sobra la columna 20
  return (
    <>
      <div key={n} style={{ ...COL, gap: 8, width: "100%" }}>
        <svg className="area wide" viewBox="-30 -30 330 210" role="img" aria-label="19 por 7 es 20 por 7, 140, menos una columna de 1 por 7, 7: 133">
          <Cells go={go} cols={20} rows={7} u={u} split={20} />
          <rect x="0" y="0" width={W} height={H} className="frame" style={fade(go, 0.9)} />
          {Array.from({ length: 7 }, (_, r) => (
            <rect key={r} x={cut + 0.12 * u} y={r * u + 0.12 * u} width={0.76 * u} height={0.76 * u} rx={0.18 * u} className="cel bad" style={fade(go, 1.6 + r * 0.05)} />
          ))}
          <rect x={cut} y="0" width={W - cut} height={H} className="hole" style={fade(go, 1.6)} />
          <text x={W / 2} y="-10" textAnchor="middle" className="lbl" style={fade(go, 0.5)}>20 × 7 = 140</text>
          <text x="-10" y={H / 2 + 6} textAnchor="end" className="lbl">7</text>
          <text x={W} y={H + 26} textAnchor="end" className="lbl bad" style={fade(go, 1.9)}>sobra 1 × 7 = 7</text>
          <text x={W / 2} y={H + 68} textAnchor="middle" className="lbl big good" style={fade(go, 2.5)}>140 − 7 = 133</text>
        </svg>
        <div className="num" style={{ ...BIG, fontSize: 24, ...rise(go, 3.1) }}>
          <span className="muted">18 × 7 =</span><span>140</span><span style={ACC}>− 14</span><span className="muted">=</span><span style={GOOD}>126</span>
        </div>
        <span className="small muted" style={fade(go, 3.6)}>Del 11 al 17, decena + unidades</span>
      </div>
      <Replay onClick={replay} />
    </>
  );
}

export const TABLAS_VISUALS: Record<string, () => ReactElement> = {
  "a2-hook": A2Hook,
  "a2-area": A2Area,
  "a2-rule": A2Rule,
};
