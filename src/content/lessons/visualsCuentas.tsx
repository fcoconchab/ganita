// Visuales animados de las cuentas de todos los días (hito C·1): listas, divisiones y atajos de multiplicar.
// Todas las cuentas que aparecen acá están verificadas en tests/cuentas.test.ts.
import { type CSSProperties, type ReactElement, type ReactNode, useEffect, useState } from "react";
import { ACC, GOOD, Replay, fade, rise, useReplay } from "./kit";

const COL = { display: "flex", flexDirection: "column", alignItems: "center" } as const;
const SKY: CSSProperties = { color: "var(--sky)" };

/** Trazo que se dibuja de punta a punta (largo aproximado `len`). */
export const draw = (go: boolean, len: number, d: number, dur = 0.6): CSSProperties => ({
  strokeDasharray: len, strokeDashoffset: go ? 0 : len, transition: `stroke-dashoffset ${dur}s var(--ease) ${d}s`,
});

/** `on` pasa a true `ms` después de que parte la animación (para lo que se mueve). */
export function useLater(go: boolean, n: number, ms: number) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    setOn(false);
    if (!go) return;
    const t = setTimeout(() => setOn(true), ms);
    return () => clearTimeout(t);
  }, [go, n, ms]);
  return on;
}

/** Marco común: título chico, contenido y "Repetir". */
export function Frame({ title, gap = 10, go, n, replay, children }: { title?: string; gap?: number; go: boolean; n: number; replay: () => void; children: ReactNode }) {
  return (
    <>
      <div key={n} className="num" style={{ ...COL, gap, width: "100%" }}>
        {title && <span className="eyebrow" style={rise(go, 0)}>{title}</span>}
        {children}
      </div>
      <Replay onClick={replay} />
    </>
  );
}

/** Escalera de cuentas: el paso a la izquierda (acento) y lo que llevas a la derecha; la última en verde. */
export function Steps({ go, rows, at = 0.3, gap = 0.7 }: { go: boolean; rows: [string, string][]; at?: number; gap?: number }) {
  return (
    <div className="ct-steps">
      {rows.map(([step, val], k) => (
        <div key={k} className="ct-step" style={rise(go, at + k * gap)}>
          <span>{step}</span>
          <b style={k === rows.length - 1 ? GOOD : k ? undefined : { color: "var(--ink-2)" }}>{val}</b>
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------- de izquierda a derecha

/** 564 → 764 → 844 → 847. */
function IzqHook() {
  const { go, replay, n } = useReplay(250);
  return <Frame title="564 + 283" {...{ go, n, replay }}><Steps go={go} rows={[["", "564"], ["+ 200", "764"], ["+ 80", "844"], ["+ 3", "847"]]} /></Frame>;
}

/** La recta de 560 a 860 (1 px por unidad): el salto de 200 ya deja cerca del final. */
function IzqWhy() {
  const { go, replay, n } = useReplay(300);
  const x = (v: number) => 20 + (v - 560);
  const jump = (a: number, b: number, h: number) => `M ${x(a)} 84 Q ${(x(a) + x(b)) / 2} ${84 - h} ${x(b)} 84`;
  return (
    <Frame title="283 = 200 + 80 + 3" gap={14} {...{ go, n, replay }}>
      <svg className="nline" viewBox="0 0 340 150" role="img" aria-label="De 564, un salto de 200 llega a 764; faltan 80 y 3 para 847">
        <line x1="10" y1="90" x2="330" y2="90" className="axis" />
        <circle cx={x(564)} cy="90" r="6" className="dot" style={fade(go, 0)} />
        <text x={x(564)} y="116" textAnchor="middle" className="lbl">564</text>
        <path d={jump(564, 764, 130)} className="jump acc" style={{ ...draw(go, 260, 0.4, 0.9), strokeWidth: 3 }} />
        <text x={(x(564) + x(764)) / 2} y="54" textAnchor="middle" className="lbl big acc" style={fade(go, 0.8)}>+ 200</text>
        <circle cx={x(764)} cy="90" r="6" className="dot" style={fade(go, 1.2)} />
        <text x={x(764)} y="116" textAnchor="middle" className="lbl strong" style={fade(go, 1.2)}>764</text>
        <text x={x(764)} y="138" textAnchor="middle" className="lbl es-t" style={fade(go, 1.6)}>unos 800, ya lo sabes</text>
        <path d={jump(764, 844, 62)} className="jump" style={draw(go, 110, 2.3, 0.5)} />
        <text x={(x(764) + x(844)) / 2} y="46" textAnchor="middle" className="lbl" style={fade(go, 2.5)}>+ 80</text>
        <circle cx={x(847)} cy="90" r="7" className="dot good" style={fade(go, 3)} />
        <text x={x(847) + 6} y="72" textAnchor="start" className="lbl" style={fade(go, 2.9)}>+ 3</text>
        <text x={x(847) + 8} y="116" textAnchor="middle" className="lbl good" style={fade(go, 3)}>847</text>
      </svg>
    </Frame>
  );
}

/** 847 − 263 baja tres peldaños: 647, 587, 584. */
function IzqRule() {
  const { go, replay, n } = useReplay(250);
  const cols: [string, string, number][] = [["847", "", 128], ["647", "− 200", 80], ["587", "− 60", 56], ["584", "− 3", 48]];
  return (
    <Frame title="847 − 263" gap={14} {...{ go, n, replay }}>
      <div className="ct-stairs">
        {cols.map(([v, step, h], k) => (
          <div key={v} style={rise(go, 0.3 + k * 0.7)}>
            <small>{step}</small>
            <b style={k === 3 ? GOOD : undefined}>{v}</b>
            <i className={k === 3 ? "good" : ""} style={{ height: h * 0.8 }} />
          </div>
        ))}
      </div>
    </Frame>
  );
}

// ---------------------------------------------------------------- parejas redondas

/** Fichas con arcos: `pairs` une las posiciones de cada pareja; `units` pinta la última cifra de cada ficha con pareja. */
function Tiles({ go, xs, pairs, units }: { go: boolean; xs: number[]; pairs: { at: [number, number]; sum: string; top: boolean }[]; units?: boolean }) {
  const gap = 10, w = (340 - gap * (xs.length - 1)) / xs.length;
  const cx = (k: number) => k * (w + gap) + w / 2;
  const of = (k: number) => pairs.findIndex((p) => p.at.includes(k));
  return (
    <svg className="ct-tiles" viewBox="0 0 340 178" role="img" aria-label={pairs.map((p) => `${xs[p.at[0]]} y ${xs[p.at[1]]} suman ${p.sum}`).join("; ")}>
      {pairs.map((p, j) => {
        const [a, b] = p.at.map(cx), d = 0.8 + j * 0.9, y = p.top ? 62 : 116, bend = p.top ? 14 : 164;
        return (
          <g key={p.sum + j} className={j ? "p2" : "p1"}>
            <path d={`M ${a} ${y} C ${a} ${bend}, ${b} ${bend}, ${b} ${y}`} style={draw(go, 320, d, 0.8)} />
            <g style={fade(go, d + 0.5)}>
              <rect x={(a + b) / 2 - 27} y={p.top ? 10 : 139} width="54" height="28" rx="14" />
              <text x={(a + b) / 2} y={p.top ? 30 : 159} textAnchor="middle" className="ct-sum">{p.sum}</text>
            </g>
          </g>
        );
      })}
      {xs.map((x, k) => {
        const j = of(k), t = String(x);
        return (
          <g key={k} className={`ct-tile ${j < 0 ? "alone" : j ? "p2" : "p1"}`} style={rise(go, k * 0.08)}>
            <rect x={k * (w + gap)} y="62" width={w} height="54" rx="14" />
            <text x={cx(k)} y="98" textAnchor="middle">{units ? t.slice(0, -1) : t}{units && <tspan className={j < 0 ? "" : "u"}>{t.slice(-1)}</tspan>}</text>
          </g>
        );
      })}
    </svg>
  );
}

export const Total = ({ go, d, left, right }: { go: boolean; d: number; left: string; right: string }) => (
  <div className="ct-total" style={rise(go, d)}><span>{left}</span><span className="muted">=</span><b style={GOOD}>{right}</b></div>
);

/** 37 con 63 y 18 con 82: dos parejas de 100. */
function ListaHook() {
  const { go, replay, n } = useReplay(250);
  return (
    <Frame {...{ go, n, replay }}>
      <Tiles go={go} xs={[37, 18, 63, 82]} pairs={[{ at: [0, 2], sum: "100", top: true }, { at: [1, 3], sum: "100", top: false }]} />
      <Total go={go} d={2.8} left="100 + 100" right="200" />
    </Frame>
  );
}

/** Cuatro barras a escala (2,8 px por unidad) que se acomodan en dos filas de 100. */
function ListaWhy() {
  const { go, replay, n } = useReplay(300);
  const moved = useLater(go, n, 1500);
  const u = 2.8, h = 34;
  // fila de partida y, al moverse, fila y corrimiento de llegada
  const bars: { v: number; row: number; to: [number, number]; cls: string }[] = [
    { v: 37, row: 0, to: [0.55, 0], cls: "p1" }, { v: 18, row: 1, to: [2.35, 0], cls: "p2" },
    { v: 63, row: 2, to: [0.55, 37], cls: "p1" }, { v: 82, row: 3, to: [2.35, 18], cls: "p2" },
  ];
  const y = (row: number) => 14 + row * (h + 8);
  return (
    <Frame gap={6} {...{ go, n, replay }}>
      <svg className="ct-bars" viewBox="-10 0 300 214" role="img" aria-label="Las barras de 37 y 63 completan 100, y las de 18 y 82 también">
        {bars.map((b, k) => (
          <g key={b.v} className={b.cls} style={{ opacity: go ? 1 : 0, transform: moved ? `translate(${b.to[1] * u}px, ${y(b.to[0]) - y(b.row)}px)` : "none", transition: `opacity .4s ${k * 0.12}s, transform 1s var(--ease) ${k * 0.08}s` }}>
            <rect x="0" y={y(b.row)} width={b.v * u - 2} height={h} rx="8" />
            <text x={(b.v * u) / 2 - 1} y={y(b.row) + 23} textAnchor="middle">{b.v}</text>
          </g>
        ))}
        {[0.55, 2.35].map((r, k) => (
          <g key={r} style={fade(moved, 1 + k * 0.25)}>
            <rect x="-3" y={y(r) - 3} width={100 * u + 4} height={h + 6} rx="10" className="ct-full" />
            <text x={50 * u} y={y(r) + h + 21} textAnchor="middle" className="lbl strong">100</text>
          </g>
        ))}
      </svg>
      <Total go={moved} d={1.7} left="100 + 100" right="200" />
    </Frame>
  );
}

/** 36 + 47 + 8 + 24 + 53: 6 con 4 y 7 con 3 cierran; el 8 va al final. */
function ListaRule() {
  const { go, replay, n } = useReplay(250);
  return (
    <Frame {...{ go, n, replay }}>
      <Tiles go={go} units xs={[36, 47, 8, 24, 53]} pairs={[{ at: [0, 3], sum: "60", top: true }, { at: [1, 4], sum: "100", top: false }]} />
      <Total go={go} d={2.8} left="60 + 100 + 8" right="168" />
    </Frame>
  );
}

// ---------------------------------------------------------------- base de referencia

/** Cada número con su diferencia contra 50; solo se suman las diferencias. */
function BaseHook() {
  const { go, replay, n } = useReplay(250);
  const xs: [number, string][] = [[48, "−2"], [52, "+2"], [47, "−3"], [53, "+3"], [54, "+4"]];
  return (
    <Frame title="base 50" gap={14} {...{ go, n, replay }}>
      <div className="ct-dev">
        {xs.map(([v, d], k) => (
          <div key={v} style={rise(go, 0.2 + k * 0.12)}>
            <b>{v}</b>
            <span className={d[0] === "+" ? "ct-up" : "ct-down"} style={fade(go, 1 + k * 0.2)}>{d}</span>
          </div>
        ))}
      </div>
      <Total go={go} d={2.4} left="5 × 50 + 4" right="254" />
    </Frame>
  );
}

/** Columnas sobre la línea de 50 (12 px por unidad): lo que sobra a la derecha rellena el hueco de su vecina. */
function BaseWhy() {
  const { go, replay, n } = useReplay(300);
  const moved = useLater(go, n, 1700);
  const xs = [48, 52, 47, 53, 54], u = 12, y0 = 78, floor = 150, step = 62, w = 46;
  const x = (k: number) => 38 + k * step - (step - w) / 2;
  return (
    <Frame gap={8} {...{ go, n, replay }}>
      <svg className="nline" viewBox="0 0 340 176" role="img" aria-label="Lo que sobra de 52 y 53 rellena lo que falta en 48 y 47; quedan 4 del 54">
        {xs.map((v, k) => {
          const d = v - 50;
          return (
            <g key={v} style={fade(go, k * 0.1)}>
              <rect x={x(k)} y={d < 0 ? y0 - d * u : y0} width={w} height={floor - y0 + Math.min(d, 0) * u} rx="6" className="ct-col" />
              {d < 0 && <rect x={x(k)} y={y0} width={w} height={-d * u} rx="6" className="ct-gap" />}
              <text x={x(k) + w / 2} y={floor + 20} textAnchor="middle" className="lbl">{v}</text>
            </g>
          );
        })}
        {xs.map((v, k) => {
          const d = v - 50;
          if (d < 0) return null;
          const last = k === xs.length - 1;
          return (
            <g key={v} style={{ opacity: go ? 1 : 0, transform: moved && !last ? `translate(${-step}px, ${d * u}px)` : "none", transition: `opacity .4s .6s, transform .9s var(--ease) ${k * 0.15}s` }}>
              <rect x={x(k)} y={y0 - d * u} width={w} height={d * u} rx="6" className={last ? "ct-over last" : "ct-over"} />
              <text x={x(k) + w / 2} y={y0 - (d * u) / 2 + 5.5} textAnchor="middle" className="ct-on">{`+${d}`}</text>
            </g>
          );
        })}
        <line x1="6" y1={y0} x2="334" y2={y0} className="ct-line" style={draw(go, 330, 0.3, 0.6)} />
        <text x="8" y={y0 - 8} className="lbl acc" style={fade(go, 0.6)}>50</text>
      </svg>
      <Total go={moved} d={1.3} left="5 × 50 + 4" right="254" />
    </Frame>
  );
}

/** 62, 58, 66 y 66 sobre 60: sobran 12 y, repartidos, las cuatro columnas quedan en 63. */
function BaseRule() {
  const { go, replay, n } = useReplay(300);
  const flat = useLater(go, n, 2100);
  const xs: [number, string][] = [[62, "+2"], [58, "−2"], [66, "+6"], [66, "+6"]];
  const h = (v: number) => 34 + (v - 56) * 7;
  return (
    <Frame title="promedio, base 60" gap={10} {...{ go, n, replay }}>
      <div className="ct-level">
        <i className="ct-level-line" style={{ bottom: h(60), ...fade(go, 0.4) }} />
        {xs.map(([v, d], k) => (
          <div key={k} style={rise(go, k * 0.1)}>
            <span className="ct-level-v">{flat ? 63 : v}</span>
            <i className={flat ? "on" : ""} style={{ height: h(flat ? 63 : v) }}><small style={fade(go && !flat, flat ? 0 : 0.8 + k * 0.15)}>{d}</small></i>
          </div>
        ))}
      </div>
      <span className="ct-note" style={rise(go, 1.5)}>sobran 12 · 12 ÷ 4 = 3</span>
      <Total go={flat} d={0.7} left="60 + 3" right="63" />
    </Frame>
  );
}

// ---------------------------------------------------------------- ÷5, ÷25, ÷125

/** Doblar y correr la coma, con la coma en su lugar nuevo. */
function Div5Hook() {
  const { go, replay, n } = useReplay(250);
  return (
    <>
      <div key={n} className="chain num">
        <span className="eyebrow" style={rise(go, 0)}>632 ÷ 5</span>
        <div className="chain-row" style={rise(go, 0.3)}><b>632</b></div>
        <div className="chain-step" style={fade(go, 0.8)}>↓ el doble</div>
        <div className="chain-row" style={rise(go, 1)}><b>1.264</b></div>
        <div className="chain-step" style={fade(go, 1.6)}>↓ la coma, 1 lugar</div>
        <div className="chain-row" style={rise(go, 1.8)}><b style={GOOD}>126<span style={ACC}>,</span>4</b></div>
      </div>
      <Replay onClick={replay} />
    </>
  );
}

/** 13 billetes de 10 que se cambian por 26 de 5. */
function Div5Why() {
  const { go, replay, n } = useReplay(300);
  const split = useLater(go, n, 1600);
  return (
    <Frame gap={14} {...{ go, n, replay }}>
      <div className={`ct-bills${split ? " ct-two" : ""}`} role="img" aria-label="13 billetes de 10 son 26 billetes de 5">
        {Array.from({ length: 13 }, (_, k) => (
          <span key={k} style={{ ...rise(go, k * 0.05), "--d": `${k * 0.04}s` } as CSSProperties}><i>5</i><i>5</i><b>10</b></span>
        ))}
      </div>
      <div className="ct-swap">
        <span style={fade(go && !split, split ? 0 : 0.8)}>13 billetes de 10</span>
        <span style={fade(split, 0.6)}>26 billetes de 5</span>
      </div>
      <Total go={split} d={1.1} left="130 ÷ 5" right="26" />
    </Frame>
  );
}

/** Dos cuentas lado a lado, en filas: título, cuenta y resultado. */
export function Minis({ go, items }: { go: boolean; items: { t: string; mid: ReactNode; end: ReactNode }[] }) {
  return (
    <div className="ct-minis" style={{ ...COL, gap: 14, width: "100%" }}>
      {items.map((x, k) => (
        <div key={x.t} style={{ ...COL, gap: 14, width: "100%" }}>
          {k > 0 && <i className="sep" style={fade(go, k * 1.7 - 0.2)} />}
          <div className="mini">
            <span className="eyebrow" style={rise(go, k * 1.7)}>{x.t}</span>
            <span className="ct-note" style={rise(go, k * 1.7 + 0.3)}>{x.mid}</span>
            <div className="mini-line" style={rise(go, k * 1.7 + 0.9)}>{x.end}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

/** 430 ÷ 25 = 17,2 · 440 ÷ 125 = 3,52. */
function Div5Rule() {
  const { go, replay, n } = useReplay(200);
  return (
    <Frame {...{ go, n, replay }}>
      <Minis go={go} items={[
        { t: "430 ÷ 25", mid: <>430 <span style={ACC}>× 4</span> = 1.720 · 2 lugares</>, end: <span style={GOOD}>17,2</span> },
        { t: "440 ÷ 125", mid: <>440 <span style={ACC}>× 8</span> = 3.520 · 3 lugares</>, end: <span style={GOOD}>3,52</span> },
      ]} />
    </Frame>
  );
}

// ---------------------------------------------------------------- divisor terminado en 5

/** 315 ÷ 35 → 630 ÷ 70 → 63 ÷ 7 = 9. */
function Div35Hook() {
  const { go, replay, n } = useReplay(250);
  const zero = <span className="ct-off">0</span>;
  return (
    <Frame gap={6} {...{ go, n, replay }}>
      <div className="ct-eq" style={rise(go, 0)}><span>315</span><em>÷</em><span>35</span></div>
      <div className="ct-eq sm" style={fade(go, 0.6)}><span style={ACC}>× 2</span><em /><span style={ACC}>× 2</span></div>
      <div className="ct-eq" style={rise(go, 1)}><span>63{zero}</span><em>÷</em><span>7{zero}</span></div>
      <div className="ct-eq sm" style={fade(go, 1.7)}><span className="muted">63</span><em>÷</em><span className="muted">7</span></div>
      <b className="ct-end" style={{ ...GOOD, ...rise(go, 2.3) }}>9</b>
    </Frame>
  );
}

/** La tira de 315 en 9 partes de 35 se estira al doble: 630 en 9 partes de 70. */
function Div35Why() {
  const { go, replay, n } = useReplay(300);
  const wide = useLater(go, n, 1300);
  const strip = (cls: string, label: string, seg: string, w: string, on: boolean, d: number) => (
    <div className="ct-strip-row" style={fade(on, d)}>
      <span>{label}</span>
      <div className={`ct-strip ${cls}`} style={{ width: w }}>{Array.from({ length: 9 }, (_, k) => <i key={k}>{seg}</i>)}</div>
    </div>
  );
  return (
    <Frame gap={14} {...{ go, n, replay }}>
      {strip("", "315, en partes de 35", "", "50%", go, 0.1)}
      {strip("acc", "630, en partes de 70", "70", wide ? "100%" : "50%", wide, 0)}
      <span className="ct-note" style={rise(wide, 0.9)}>Todo creció al doble. Las partes siguen siendo 9.</span>
      <Total go={wide} d={1.4} left="315 ÷ 35 = 630 ÷ 70" right="9" />
    </Frame>
  );
}

/** 371 ÷ 35 = 742 ÷ 70 = 74,2 ÷ 7 = 10,6 y en qué se convierten 15, 45 y 55. */
function Div35Rule() {
  const { go, replay, n } = useReplay(200);
  return (
    <Frame gap={6} {...{ go, n, replay }}>
      <div className="ct-eq" style={rise(go, 0)}><span>371</span><em>÷</em><span>35</span></div>
      <div className="ct-eq" style={rise(go, 0.6)}><span>742</span><em>÷</em><span>7<span className="ct-off">0</span></span></div>
      <div className="ct-eq" style={rise(go, 1.3)}><span>74<span style={ACC}>,</span>2</span><em>÷</em><span>7</span></div>
      <b className="ct-end" style={{ ...GOOD, ...rise(go, 2) }}>10,6</b>
      <div className="ct-map" style={rise(go, 2.6)}>
        {[["15", "30"], ["45", "90"], ["55", "110"]].map(([a, b]) => <span key={a}>{a} <em>→</em> <b>{b}</b></span>)}
      </div>
    </Frame>
  );
}

// ---------------------------------------------------------------- cancelar antes de multiplicar

/** Un número que se tacha y deja otro encima. */
const Struck = ({ go, d, v, to, cls }: { go: boolean; d: number; v: string; to: string; cls: string }) => (
  <span className={`ct-struck ${cls}`}>
    <small style={rise(go, d + 0.35)}>{to}</small>
    <span style={{ opacity: go ? 0.45 : 1, transition: `opacity .4s ${d}s` }}>{v}</span>
    <i style={{ transform: `rotate(-14deg) scaleX(${go ? 1 : 0})`, transition: `transform .4s var(--ease) ${d}s` }} />
  </span>
);

/** (48 × 35) ÷ 12: el 48 y el 12 se achican a 4 y 1. */
function CancelaHook() {
  const { go, replay, n } = useReplay(300);
  return (
    <Frame gap={18} {...{ go, n, replay }}>
      <div className="ct-frac">
        <div><Struck go={go} d={0.8} v="48" to="4" cls="p1" /><em>×</em><span>35</span></div>
        <i />
        <div><Struck go={go} d={0.8} v="12" to="1" cls="p1" /></div>
      </div>
      <Total go={go} d={2} left="4 × 35" right="140" />
    </Frame>
  );
}

/** 48 puntos en 4 grupos de 12: al dividir por 12, cada grupo queda en 1. */
function CancelaWhy() {
  const { go, replay, n } = useReplay(300);
  const one = useLater(go, n, 1700);
  return (
    <Frame gap={12} {...{ go, n, replay }}>
      <div className={`ct-groups${one ? " one" : ""}`} role="img" aria-label="48 son 4 grupos de 12; divididos por 12 quedan 4">
        {[0, 1, 2, 3].map((g) => (
          <span key={g} style={rise(go, g * 0.15)}>
            {Array.from({ length: 12 }, (_, k) => <i key={k} />)}
            <b>1</b>
          </span>
        ))}
      </div>
      <div className="ct-swap">
        <span style={fade(go && !one, one ? 0 : 0.8)}>48 = 4 grupos de 12</span>
        <span style={fade(one, 0.6)}>÷ 12: queda 1 por grupo, son 4</span>
      </div>
      <Total go={one} d={1.2} left="4 × 35" right="140" />
    </Frame>
  );
}

/** 36 × 35 ÷ (4 × 7): el 36 con el 4 y el 35 con el 7. */
function CancelaRule() {
  const { go, replay, n } = useReplay(300);
  return (
    <Frame title="28 = 4 × 7" gap={18} {...{ go, n, replay }}>
      <div className="ct-frac">
        <div><Struck go={go} d={0.8} v="36" to="9" cls="p1" /><em>×</em><Struck go={go} d={1.8} v="35" to="5" cls="p2" /></div>
        <i />
        <div><Struck go={go} d={0.8} v="4" to="1" cls="p1" /><em>×</em><Struck go={go} d={1.8} v="7" to="1" cls="p2" /></div>
      </div>
      <Total go={go} d={2.9} left="9 × 5" right="45" />
    </Frame>
  );
}

// ---------------------------------------------------------------- doblar y dividir

/** 35 × 14 → 70 × 7. */
function DoblarHook() {
  const { go, replay, n } = useReplay(250);
  return (
    <Frame gap={6} {...{ go, n, replay }}>
      <div className="ct-eq" style={rise(go, 0)}><span>35</span><em>×</em><span>14</span></div>
      <div className="ct-eq sm" style={fade(go, 0.6)}><span style={ACC}>↓ doble</span><em /><span style={SKY}>↓ mitad</span></div>
      <div className="ct-eq" style={rise(go, 1.1)}><span style={ACC}>70</span><em>×</em><span style={SKY}>7</span></div>
      <b className="ct-end" style={{ ...GOOD, ...rise(go, 1.9) }}>490</b>
    </Frame>
  );
}

/** El rectángulo de 35 × 14 (4 px por unidad) se corta por la mitad y se vuelve uno de 70 × 7. */
function DoblarWhy() {
  const { go, replay, n } = useReplay(300);
  const moved = useLater(go, n, 1500);
  const u = 4, W = 35 * u, H = 7 * u;
  return (
    <Frame gap={6} {...{ go, n, replay }}>
      <svg className="area wide" viewBox="-30 -26 330 118" role="img" aria-label="35 por 14 cortado por la mitad es 70 por 7">
        <rect x="0" y="0" width={W} height={H} className="sq" style={{ opacity: go ? 1 : 0, transform: moved ? `translateY(${H / 2}px)` : "none", transition: "opacity .4s, transform 1s var(--ease)" }} />
        <rect x="0" y={H} width={W} height={H} className="strip" style={{ opacity: go ? 1 : 0, transform: moved ? `translate(${W}px, ${-H / 2}px)` : "none", transition: "opacity .4s, transform 1s var(--ease)" }} />
        <line x1="-8" y1={H} x2={W + 8} y2={H} className="cut" style={{ ...draw(go, 160, 0.6, 0.5), ...fade(go && !moved, 0) }} />
        <g style={fade(go && !moved, 0.2)}>
          <text x={W / 2} y="-9" textAnchor="middle" className="lbl">35</text>
          <text x="-9" y={H + 6} textAnchor="end" className="lbl">14</text>
        </g>
        <g style={fade(moved, 0.9)}>
          <text x={W} y={H / 2 - 9} textAnchor="middle" className="lbl acc">70</text>
          <text x="-9" y={H + 6} textAnchor="end" className="lbl acc">7</text>
          <rect x="0" y={H / 2} width={2 * W} height={H} className="outline" />
        </g>
      </svg>
      <Total go={moved} d={1.3} left="70 × 7" right="490" />
    </Frame>
  );
}

/** 35 × 24 = 70 × 12 = 140 × 6 = 840. */
function DoblarRule() {
  const { go, replay, n } = useReplay(200);
  const rows: [string, string][] = [["35", "24"], ["70", "12"], ["140", "6"]];
  return (
    <Frame gap={8} {...{ go, n, replay }}>
      {rows.map(([a, b], k) => (
        <div key={a} className="ct-eq" style={rise(go, k * 0.8)}><span style={k ? ACC : undefined}>{a}</span><em>×</em><span style={k ? SKY : undefined}>{b}</span></div>
      ))}
      <b className="ct-end" style={{ ...GOOD, ...rise(go, 2.4) }}>840</b>
    </Frame>
  );
}

// ---------------------------------------------------------------- ×15 y ×1,5

/** 460 y su mitad. */
function X15Hook() {
  const { go, replay, n } = useReplay(250);
  return <Frame title="46 × 15" {...{ go, n, replay }}><Steps go={go} rows={[["× 10", "460"], ["su mitad", "+ 230"], ["", "690"]]} /></Frame>;
}

/** 46 × 15 (5,6 px por unidad de ancho, 8 de alto): un bloque de 10 filas y otro de 5, la mitad justa. */
function X15Why() {
  const { go, replay, n } = useReplay(300);
  const W = 46 * 5.6, H = 80, h = 40;
  return (
    <Frame gap={6} {...{ go, n, replay }}>
      <svg className="area wide" viewBox="-36 -26 320 152" role="img" aria-label="46 por 15 es 46 por 10, 460, más la mitad, 230">
        <text x={W / 2} y="-9" textAnchor="middle" className="lbl">46</text>
        <rect x="0" y="0" width={W} height={H} className="sq" style={fade(go, 0.1)} />
        <text x="-10" y={H / 2 + 6} textAnchor="end" className="lbl" style={fade(go, 0.3)}>10</text>
        <text x={W / 2} y={H / 2 + 8} textAnchor="middle" className="lbl big" style={fade(go, 0.5)}>460</text>
        <rect x="0" y={H} width={W} height={h} className="strip" style={{ opacity: go ? 1 : 0, transform: go ? "none" : `translateY(${-h}px)`, transition: "opacity .4s 1.1s, transform .8s var(--ease) 1.1s" }} />
        <text x="-10" y={H + h / 2 + 6} textAnchor="end" className="lbl acc" style={fade(go, 1.6)}>5</text>
        <text x={W / 2} y={H + h / 2 + 7} textAnchor="middle" className="lbl acc" style={fade(go, 1.7)}>la mitad: 230</text>
      </svg>
      <Total go={go} d={2.4} left="460 + 230" right="690" />
    </Frame>
  );
}

/** 84 × 1,5 en barras (una entera y una media) y el 15% de 46. */
function X15Rule() {
  const { go, replay, n } = useReplay(250);
  return (
    <Frame gap={14} {...{ go, n, replay }}>
      <span className="eyebrow" style={rise(go, 0)}>84 × 1,5</span>
      <div className="ct-half">
        <span style={rise(go, 0.2)}>84</span>
        <span className="acc" style={rise(go, 0.9)}>42</span>
      </div>
      <Total go={go} d={1.5} left="84 + 42" right="126" />
      <i className="sep" style={fade(go, 2)} />
      <span className="ct-note" style={rise(go, 2.2)}>15% de 46: 4,6 + 2,3 = <b style={GOOD}>6,9</b></span>
    </Frame>
  );
}

// ---------------------------------------------------------------- multiplicar por casi redondo

/** 3.330 menos un 37. */
function CasixHook() {
  const { go, replay, n } = useReplay(250);
  return <Frame title="37 × 89" {...{ go, n, replay }}><Steps go={go} rows={[["37 × 90", "3.330"], ["devuelve", "− 37"], ["", "3.293"]]} /></Frame>;
}

/** 90 × 37 a escala (3 px por unidad): la última columna, de 1 × 37, se va. */
function CasixWhy() {
  const { go, replay, n } = useReplay(300);
  const out = useLater(go, n, 1500);
  const u = 3, W = 90 * u, H = 37 * u, cut = 89 * u;
  return (
    <Frame gap={4} {...{ go, n, replay }}>
      <svg className="area wide" viewBox="-34 -28 336 164" role="img" aria-label="37 por 90 menos una franja de 37 por 1">
        <rect x="0" y="0" width={cut} height={H} className="sq" style={fade(go, 0.1)} />
        <g style={{ opacity: go ? 1 : 0, transform: out ? "translateX(14px)" : "none", transition: "opacity .4s .1s, transform .8s var(--ease)" }}>
          <rect x={cut} y="0" width={u} height={H} className={out ? "gone" : "sq"} />
        </g>
        <text x="-10" y={H / 2 + 6} textAnchor="end" className="lbl">37</text>
        <text x={W / 2} y="-10" textAnchor="middle" className="lbl" style={fade(go && !out, 0.2)}>90</text>
        <text x={cut / 2} y="-10" textAnchor="middle" className="lbl strong" style={fade(out, 0.5)}>89</text>
        <text x={W / 2} y={H / 2 + 8} textAnchor="middle" className="lbl big" style={fade(go && !out, 0.5)}>3.330</text>
        <text x={cut / 2} y={H / 2 + 8} textAnchor="middle" className="lbl big" style={fade(out, 0.9)}>37 × 89</text>
        <text x={W + 16} y={H + 20} textAnchor="end" className="lbl bad" style={fade(out, 0.5)}>− 37 × 1</text>
      </svg>
      <Total go={out} d={1.3} left="3.330 − 37" right="3.293" />
    </Frame>
  );
}

/** Seis precios de 4.990: seis de 5.000 y 10 de vuelta por cada uno. */
function CasixRule() {
  const { go, replay, n } = useReplay(250);
  return (
    <Frame title="6 × $4.990" gap={12} {...{ go, n, replay }}>
      <div className="ct-tags">
        {Array.from({ length: 6 }, (_, k) => (
          <span key={k} style={rise(go, 0.2 + k * 0.08)}><b>$5.000</b><small style={fade(go, 1.1 + k * 0.12)}>− 10</small></span>
        ))}
      </div>
      <Total go={go} d={2.2} left="30.000 − 60" right="29.940" />
    </Frame>
  );
}

// ---------------------------------------------------------------- mismas decenas, unidades que suman 10

const Glue = ({ go, d, a, sa, b, sb }: { go: boolean; d: number; a: string; sa: string; b: ReactNode; sb: string }) => (
  <div className="pair">
    <span className="pair-cell" style={rise(go, d)}><b>{a}</b><small>{sa}</small></span>
    <span className="pair-bar" style={fade(go, d + 0.5)}>|</span>
    <span className="pair-cell" style={rise(go, d + 0.7)}><b style={ACC}>{b}</b><small>{sb}</small></span>
  </div>
);

/** 43 × 47: 4 × 5 = 20 | 3 × 7 = 21. */
function Suma10Hook() {
  const { go, replay, n } = useReplay(250);
  return (
    <Frame title="43 × 47" gap={16} {...{ go, n, replay }}>
      <Glue go={go} d={0.3} a="20" sa="4 × 5" b="21" sb="3 × 7" />
      <b className="ct-end" style={{ ...GOOD, ...rise(go, 1.8) }}>2.021</b>
    </Frame>
  );
}

/** 47 × 43 a escala (3,6 px por unidad): la franja de 40 × 3 gira y completa 40 × 50; queda la esquina de 7 × 3. */
function Suma10Why() {
  const { go, replay, n } = useReplay(300);
  const moved = useLater(go, n, 1700);
  const u = 3.6, F = 40 * u, S = 7 * u, T = 3 * u; // 144 · 25,2 · 10,8
  return (
    <Frame gap={0} {...{ go, n, replay }}>
      <svg className="area" viewBox="-34 -26 260 226" role="img" aria-label="47 por 43 es 40 por 50 más 7 por 3">
        <rect x="0" y="0" width={F + S} height={F} className="sq" style={fade(go, 0.1)} />
        <rect x="0" y={F} width={F} height={T} className="strip" style={{
          opacity: go ? 1 : 0, transformBox: "fill-box", transformOrigin: "center",
          transform: moved ? `translate(${F + S + T / 2 - F / 2}px, ${-(F / 2 + T / 2)}px) rotate(-90deg)` : "none",
          transition: "opacity .4s .5s, transform 1.1s var(--ease)",
        }} />
        <rect x={F} y={F} width={S} height={T} className="corner" style={fade(go, 0.8)} />
        <line x1={F} y1="0" x2={F} y2={F} className="cut" style={{ strokeWidth: 1, ...fade(go && !moved, 0.4) }} />
        <g style={fade(go && !moved, 0.6)}>
          <text x={F / 2} y="-9" textAnchor="middle" className="lbl">40</text>
          <text x={F + S / 2} y="-9" textAnchor="middle" className="lbl">7</text>
          <text x="-10" y={F + 10} textAnchor="end" className="lbl acc">3</text>
        </g>
        <text x="-10" y={F / 2 + 6} textAnchor="end" className="lbl" style={fade(go, 0.4)}>40</text>
        <g style={fade(moved, 1)}>
          <text x={(F + S + T) / 2} y="-9" textAnchor="middle" className="lbl acc">50</text>
          <rect x="0" y="0" width={F + S + T} height={F} className="outline" />
          <text x={(F + S) / 2} y={F / 2 + 2} textAnchor="middle" className="lbl big">40 × 50</text>
          <text x={(F + S) / 2} y={F / 2 + 24} textAnchor="middle" className="lbl">= 2.000</text>
          <text x={F - 8} y={F + 20} textAnchor="end" className="lbl good">7 × 3 = 21</text>
        </g>
        <text x={(F + S + T) / 2} y={F + 52} textAnchor="middle" className="lbl big good" style={fade(moved, 1.6)}>2.000 + 21 = 2.021</text>
      </svg>
    </Frame>
  );
}

/** El 09 lleva dos cifras: 41 × 49 = 2.009 · con tres cifras, 112 × 118 = 13.216. */
function Suma10Rule() {
  const { go, replay, n } = useReplay(200);
  return (
    <Frame {...{ go, n, replay }}>
      <Minis go={go} items={[
        { t: "41 × 49", mid: <>4 × 5 = 20 · 1 × 9 = <span style={ACC}>0</span>9</>, end: <>20<span className="muted"> | </span><span style={ACC}>0</span>9 <span className="muted">=</span> <span style={GOOD}>2.009</span></> },
        { t: "112 × 118", mid: <>11 × 12 = 132 · 2 × 8 = 16</>, end: <>132<span className="muted"> | </span>16 <span className="muted">=</span> <span style={GOOD}>13.216</span></> },
      ]} />
    </Frame>
  );
}

export const CUENTAS_VISUALS: Record<string, () => ReactElement> = {
  "izq-hook": IzqHook, "izq-why": IzqWhy, "izq-rule": IzqRule,
  "lista-hook": ListaHook, "lista-why": ListaWhy, "lista-rule": ListaRule,
  "base-hook": BaseHook, "base-why": BaseWhy, "base-rule": BaseRule,
  "div5-hook": Div5Hook, "div5-why": Div5Why, "div5-rule": Div5Rule,
  "div35-hook": Div35Hook, "div35-why": Div35Why, "div35-rule": Div35Rule,
  "cancela-hook": CancelaHook, "cancela-why": CancelaWhy, "cancela-rule": CancelaRule,
  "doblar-hook": DoblarHook, "doblar-why": DoblarWhy, "doblar-rule": DoblarRule,
  "x15-hook": X15Hook, "x15-why": X15Why, "x15-rule": X15Rule,
  "casix-hook": CasixHook, "casix-why": CasixWhy, "casix-rule": CasixRule,
  "suma10-hook": Suma10Hook, "suma10-why": Suma10Why, "suma10-rule": Suma10Rule,
};
