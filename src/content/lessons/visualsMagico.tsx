// Visuales animados del cuadrado mágico: el truco (47), por qué funciona (cuatro colores) y el reparto (87).
// Las cuentas salen de core/magico.ts y se verifican en tests/magico.test.ts.
import { type CSSProperties, type ReactElement, useEffect, useState } from "react";
import { BASE, BASE_SUM, LINES, groupOf, planOf, quickSquareOf, squareOf } from "../../core/magico";
import { MagicGrid, MagicPath } from "../../ui/MagicGrid";
import { ACC, GOOD, fade, rise, useReplay } from "./kit";
import { Frame, NOTE } from "./visualsChile";

/** Los números de los visuales, para el test. */
export const MZ = { quick: 47, full: 87 };

/** Avanza de 0 a `max` cada `every` ms después de `start`; se queda en `max`. */
function useBeat(n: number, max: number, every: number, start: number) {
  const [k, setK] = useState(0);
  useEffect(() => {
    setK(0);
    let id = 0;
    const t = window.setTimeout(() => {
      setK(1);
      id = window.setInterval(() => setK((x) => { if (x + 1 >= max) clearInterval(id); return Math.min(max, x + 1); }), every);
    }, start);
    return () => { clearTimeout(t); clearInterval(id); };
  }, [n, max, every, start]);
  return k;
}

const EQ: CSSProperties = { fontSize: 22, display: "flex", gap: 8, alignItems: "baseline", justifyContent: "center", whiteSpace: "nowrap" };

/** El recorrido se llena del 1 al 16 y los cuatro últimos suben 13: todo suma 47. */
function MagicoHook() {
  const { go, replay, n } = useReplay(200);
  const N = MZ.quick, extra = N - BASE_SUM, sq = quickSquareOf(N);
  const k = useBeat(n, 17, 170, 500); // 16 casillas y el salto
  const jump = k > 16;
  return (
    <Frame n={n} replay={replay} gap={14}>
      <MagicGrid
        label={`El cuadrado del 47: ${sq.join(", ")}`}
        cells={BASE.map((b, i) => ({ v: k >= b ? (jump ? sq[i] : b) : null, cls: b > 12 && jump ? "mg-is-up" : k === b ? "mg-is-just" : "" }))}
      />
      <div className="num" style={EQ}>
        <span style={rise(go, 0)}>47 <span className="muted">− 34 =</span> <b style={ACC}>{extra}</b></span>
        <span style={{ ...NOTE, ...fade(jump, 0.2) }}>a los cuatro últimos</span>
      </div>
    </Frame>
  );
}

/** Cada línea que se enciende tiene los cuatro colores. */
function MagicoWhy() {
  const { replay, n } = useReplay(200);
  const order = [0, 5, 8, 2, 7, 9]; // filas, columnas y diagonales salteadas
  const k = useBeat(n, order.length + 1, 1100, 900);
  const line = k >= 1 && k <= order.length ? LINES[order[k - 1]] : null;
  const dots = line ? line.cells.map((c) => groupOf(BASE[c])) : [0, 1, 2, 3];
  return (
    <Frame n={n} replay={replay} gap={14}>
      <MagicGrid
        tint className="mg-is-solid" label="Los cuatro grupos del recorrido en colores: cada línea toca los cuatro"
        cells={BASE.map((b, i) => ({ v: b, cls: line ? (line.cells.includes(i) ? "mg-is-lit" : "mg-is-dim") : "" }))}
      />
      <div className="mg-dots" aria-hidden="true">
        {dots.map((g, i) => <i key={i} className={`g${g + 1}`} />)}
        <b>{line ? line.name : "Cualquier línea"}</b>
      </div>
      <span style={NOTE}>los cuatro colores, una vez cada uno</span>
    </Frame>
  );
}

/** 87: se reparte 13 a todas y el que sobra salta en la 13. */
function MagicoRule() {
  const { go, replay, n } = useReplay(200);
  const N = MZ.full, p = planOf(N), sq = squareOf(N);
  const k = useBeat(n, 16, 210, 1900);
  return (
    <Frame n={n} replay={replay} gap={12}>
      <div className="mg-split num">
        <span style={rise(go, 0)}><small>87 − 34</small><b>{p.extra}</b></span>
        <i style={fade(go, 0.4)}>÷ 4</i>
        <span style={rise(go, 0.6)}><small>a todas</small><b style={ACC}>{p.each}</b></span>
        <span style={rise(go, 1.1)}><small>sobra</small><b className="g4">{p.rest}</b></span>
      </div>
      <MagicGrid
        tint label={`El cuadrado del 87: ${sq.join(", ")}`}
        cells={BASE.map((b, i) => ({ ghost: b, v: k >= b ? sq[i] : null, cls: k === b ? "mg-is-just" : "" }))}
      >
        <MagicPath to={k} />
      </MagicGrid>
      <div className="num" style={{ ...EQ, fontSize: 19, ...fade(k >= 13, 0) }}>
        <span>24, 25 <span className="muted">→</span> <b className="g4">27</b>, 28, 29, 30</span> <span style={{ ...NOTE, ...GOOD, alignSelf: "center" }}>saltas 1</span>
      </div>
    </Frame>
  );
}

export const MAGICO_VISUALS: Record<string, () => ReactElement> = { "magico-hook": MagicoHook, "magico-why": MagicoWhy, "magico-rule": MagicoRule };
