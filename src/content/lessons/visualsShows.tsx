// Visuales de los shows (hito 2): raíz cúbica y raíz quinta.
// Los números salen de rootParts (src/core/generators.ts), probado para cada raíz de 10 a 99.
// Color: la cifra de las unidades (terminación) en azafrán; la de las decenas (miles) en verde.
import type { ReactElement } from "react";
import { fmt, sup } from "../../core/facts";
import { CUBES, FIFTHS, rootParts } from "../../core/generators";
import { Radical } from "../../ui/Drill";
import { ACC, GOOD, Replay, fade, rise, useReplay } from "./kit";

/** Separa las últimas `k` cifras de un número con puntos: (300763, 3) → ["300", ".763"]. */
function splitTail(n: number, k: number): [string, string] {
  const s = fmt(n);
  // contar k cifras desde el final, saltando puntos
  let digits = 0, i = s.length;
  while (i > 0 && digits < k) { i--; if (s[i] !== ".") digits++; }
  if (s[i - 1] === ".") i--; // el punto queda con la cola
  return [s.slice(0, i), s.slice(i)];
}

/** El truco de un vistazo: tapa la cola, la terminación da las unidades y lo que queda, las decenas. */
function RootHook({ root, e }: { root: number; e: 3 | 5 }) {
  const { go, replay, n } = useReplay(300);
  const num = root ** e;
  const p = rootParts(num, e);
  const [head, tail] = splitTail(num, e);
  const tailBody = tail.slice(0, -1), last = tail.slice(-1);
  return (
    <>
      <div key={n} className="rhook num">
        <div className="rhook-q" style={rise(go, 0)}>
          <Radical n={e}>
            <span className={`rhook-head${go ? " on" : ""}`}>{head}</span>
            <span className={`rhook-tail${go ? " on" : ""}`}>{tailBody}<span className="rhook-last">{last}</span></span>
          </Radical>
        </div>
        <div className="rhook-rows">
          <div className="rhook-row" style={rise(go, 1.1)}>
            <span className="rhook-tag">termina en <b style={ACC}>{p.end}</b></span>
            <span className="rhook-arrow">→</span>
            <b className="rhook-digit" style={ACC}>{p.unit}</b>
          </div>
          <div className="rhook-row" style={rise(go, 2.0)}>
            <span className="rhook-tag">{fmt(p.lo)} &lt; <b style={GOOD}>{fmt(p.lead)}</b> &lt; {fmt(p.hi)}</span>
            <span className="rhook-arrow">→</span>
            <b className="rhook-digit" style={GOOD}>{p.tens}</b>
          </div>
        </div>
        <div className="rhook-ans" style={rise(go, 2.9)}>
          <span style={GOOD}>{p.tens}</span><span style={ACC}>{p.unit}</span>
        </div>
      </div>
      <Replay onClick={replay} />
    </>
  );
}

/** Los cubos del 0 al 9: cada uno termina en una cifra distinta; solo se cruzan 2↔8 y 3↔7. */
function CubeEnds() {
  const { go, replay, n } = useReplay(250);
  return (
    <>
      <div key={n} className="ends">
        <div className="ends-grid">
          {CUBES.map((c, d) => {
            const end = c % 10;
            const cross = end !== d;
            const s = fmt(c);
            return (
              <div key={d} className={`end-cell${cross ? " cross" : ""}${go ? " on" : ""}`} style={{ transitionDelay: `${0.15 + d * 0.12}s` }}>
                <span className="end-base num">{d}<sup>3</sup></span>
                <span className="end-val num">{s.slice(0, -1)}<b>{s.slice(-1)}</b></span>
              </div>
            );
          })}
        </div>
        <span className="bar-note" style={fade(go, 1.8)}>
          Cada cubo termina distinto.<br />Solo se cruzan <b style={ACC}>2&nbsp;↔&nbsp;8</b> y <b style={ACC}>3&nbsp;↔&nbsp;7</b>
        </span>
      </div>
      <Replay onClick={replay} />
    </>
  );
}

/** Las quintas del 2 al 9: todas terminan en la misma cifra que su base. */
function FifthEnds() {
  const { go, replay, n } = useReplay(250);
  return (
    <>
      <div key={n} className="ends">
        <div className="ends-grid four">
          {FIFTHS.slice(2).map((v, k) => {
            const d = k + 2;
            const s = fmt(v);
            return (
              <div key={d} className={`end-cell same${go ? " on" : ""}`} style={{ transitionDelay: `${0.15 + k * 0.14}s` }}>
                <span className="end-base num">{d}<sup>5</sup></span>
                <span className="end-val num">{s.slice(0, -1)}<b>{s.slice(-1)}</b></span>
              </div>
            );
          })}
        </div>
        <span className="bar-note" style={fade(go, 1.6)}>La quinta termina en la misma cifra.<br />Las diez cifras, siempre.</span>
      </div>
      <Replay onClick={replay} />
    </>
  );
}

/**
 * Lo que queda al tapar la cola cae entre dos potencias: una ventana de la escalera
 * con el número clavado entre las dos y la cifra de las decenas debajo.
 */
function RootLadder({ root, e }: { root: number; e: 3 | 5 }) {
  const { go, replay, n } = useReplay(250);
  const num = root ** e;
  const p = rootParts(num, e);
  const table = e === 3 ? CUBES : FIFTHS;
  // ventana: una potencia antes de la de abajo y una después de la de arriba
  const ds = [p.tens - 1, p.tens, p.tens + 1, p.tens + 2].filter((d) => d >= 1 && d <= 9);
  const W = 320, x0 = 34, x1 = W - 34;
  const xs = ds.map((_, k) => x0 + (k * (x1 - x0)) / (ds.length - 1));
  const xOf = (d: number) => xs[ds.indexOf(d)];
  const lo = xOf(p.tens), hi = p.tens + 1 <= 9 ? xOf(p.tens + 1) : x1;
  const pin = (lo + hi) / 2;
  const [head] = splitTail(num, e);
  return (
    <>
      <div key={n} className="rladder">
        <div className="rladder-q num" style={rise(go, 0)}>
          <Radical n={e}><span>{head}</span><span className="muted">{splitTail(num, e)[1]}</span></Radical>
        </div>
        <svg viewBox={`0 0 ${W} 120`} className="nline rl-svg" aria-label={`${fmt(p.lead)} está entre ${fmt(p.lo)} y ${fmt(p.hi)}`}>
          <line x1={8} y1={64} x2={W - 8} y2={64} className="axis" />
          <line x1={lo} y1={64} x2={hi} y2={64} className="rl-seg" style={{ strokeDasharray: hi - lo, strokeDashoffset: go ? 0 : hi - lo, transition: "stroke-dashoffset .6s var(--ease) 1.4s" }} />
          {ds.map((d) => (
            <g key={d} style={fade(go, 0.3 + ds.indexOf(d) * 0.15)}>
              <line x1={xOf(d)} y1={56} x2={xOf(d)} y2={72} className="tick" />
              <text x={xOf(d)} y={44} textAnchor="middle" className={`lbl${d === p.tens ? " good" : ""}`}>{d}{sup(e)}</text>
              <text x={xOf(d)} y={92} textAnchor="middle" className={`lbl${d === p.tens || d === p.tens + 1 ? " strong" : ""}`}>{fmt(table[d])}</text>
            </g>
          ))}
          <g style={{ opacity: go ? 1 : 0, transform: go ? "none" : "translateY(-14px)", transition: "opacity .4s .9s, transform .5s var(--ease) .9s" }}>
            <circle cx={pin} cy={64} r={6} className="dot acc-dot" />
            <text x={pin} y={30} textAnchor="middle" className="lbl acc big">{fmt(p.lead)}</text>
          </g>
          <text x={pin} y={114} textAnchor="middle" className="lbl good big" style={fade(go, 2.0)}>→ {p.tens}</text>
        </svg>
        <div className="rhook-row" style={rise(go, 2.5)}>
          <span className="rhook-tag">termina en <b style={ACC}>{p.end}</b></span>
          <span className="rhook-arrow">→</span>
          <b className="rhook-digit" style={ACC}>{p.unit}</b>
          <span className="rhook-eq">=</span>
          <b className="rhook-digit big"><span style={GOOD}>{p.tens}</span><span style={ACC}>{p.unit}</span></b>
        </div>
      </div>
      <Replay onClick={replay} />
    </>
  );
}

/** Ejemplos de las lecciones (los textos los repiten; tests/shows.test.ts los revisa). */
export const SHOW_EXAMPLES = { cubeHook: 67, cubeRule: 34, fifthHook: 37, fifthRule: 73 } as const;

export const SHOWS_VISUALS: Record<string, () => ReactElement> = {
  "cub-hook": () => <RootHook root={SHOW_EXAMPLES.cubeHook} e={3} />,
  "cub-ends": CubeEnds,
  "cub-rule": () => <RootLadder root={SHOW_EXAMPLES.cubeRule} e={3} />,
  "quin-hook": () => <RootHook root={SHOW_EXAMPLES.fifthHook} e={5} />,
  "quin-ends": FifthEnds,
  "quin-rule": () => <RootLadder root={SHOW_EXAMPLES.fifthRule} e={5} />,
};
