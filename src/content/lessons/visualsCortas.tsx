// Visuales animados de finanzas cortas y estimación (hito C·2).
// Todas las cuentas que aparecen acá están verificadas en tests/cortas.test.ts.
import type { CSSProperties, ReactElement, ReactNode } from "react";
import { ACC, GOOD, fade, rise, useReplay } from "./kit";
import { Frame, Minis, Total, draw, useLater } from "./visualsCuentas";

export const SKY: CSSProperties = { color: "var(--sky)" };
export const BAD: CSSProperties = { color: "var(--bad)" };
export const Note = ({ go, d, children }: { go: boolean; d: number; children: ReactNode }) => <span className="ct-note" style={rise(go, d)}>{children}</span>;

// ---------------------------------------------------------------- piezas comunes

export interface Col { v: string; h: number; step?: string; tone?: "acc" | "good" | "bad"; base?: number }

/**
 * Columnas a escala (h en unidades de valor, `max` arriba). `step` es el cambio que lleva a esa columna;
 * `base` pinta de color solo lo que pasa de ese valor; `line` marca el punto de partida.
 */
export function Cols({ go, cols, max, line, gap = 0.9, label }: { go: boolean; cols: Col[]; max: number; line?: number; gap?: number; label: string }) {
  const W = 320, H = 136, floor = 172, w = 58, step = W / cols.length;
  const y = (v: number) => floor - (v / max) * H;
  const x = (k: number) => step * k + (step - w) / 2;
  return (
    <svg className="fc-cols" viewBox="0 0 320 200" role="img" aria-label={label}>
      {cols.map((c, k) => {
        const d = 0.2 + k * gap, low = c.base === undefined ? c.h : Math.min(c.h, c.base);
        return (
          <g key={k}>
            <g style={{ transformBox: "fill-box", transformOrigin: "50% 100%", transform: go ? "none" : "scaleY(0)", transition: `transform .7s var(--ease) ${d}s` }}>
              <rect x={x(k)} y={y(low)} width={w} height={floor - y(low)} rx="7" className="fc-base" />
              {c.base !== undefined && c.h > c.base && <rect x={x(k)} y={y(c.h)} width={w} height={y(c.base) - y(c.h) - 2} rx="7" className={`fc-${c.tone ?? "acc"}`} />}
            </g>
            <text x={x(k) + w / 2} y={floor + 21} textAnchor="middle" className="lbl strong" style={fade(go, d + 0.3)}>{c.v}</text>
            {c.step && <text x={x(k) - (step - w) / 2} y={Math.min(y(c.h), y(cols[k - 1].h)) - 12} textAnchor="middle" className={`lbl fc-step ${c.tone ?? "acc"}`} style={fade(go, d)}>{c.step}</text>}
          </g>
        );
      })}
      {line !== undefined && <line x1="4" y1={y(line)} x2="316" y2={y(line)} className="fc-ref" style={fade(go, 0.5)} />}
    </svg>
  );
}

/** Fila de bloques iguales: `a` grises y `b` de color, con una medida arriba y otra abajo. */
export function Blocks({ go, a, b, d = 0.2, top, bottom, aLabel, bLabel }: { go: boolean; a: number; b: number; d?: number; top?: ReactNode; bottom?: ReactNode; aLabel?: string; bLabel?: string }) {
  const t = a + b;
  return (
    <div className="fc-blocks" style={{ gridTemplateColumns: `repeat(${t}, minmax(0, 1fr))` }}>
      {top && <div className="fc-span up" style={{ gridColumn: `1 / span ${a}`, ...fade(go, d + 0.7) }}><b>{top}</b><i /></div>}
      {Array.from({ length: t }, (_, k) => (
        <span key={k} className={k < a ? "" : "on"} style={{ gridRow: 2, ...rise(go, d + (k < a ? k * 0.07 : 0.9)) }}>{k < a ? aLabel : bLabel}</span>
      ))}
      {bottom && <div className="fc-span down" style={{ gridColumn: `1 / span ${t}`, ...fade(go, d + 1.6) }}><i /><b>{bottom}</b></div>}
    </div>
  );
}

/** Tabla de dos columnas con una flecha al medio; `key` destaca una fila. */
export function Pairs({ go, head, rows, hot }: { go: boolean; head: [string, string]; rows: [string, string][]; hot?: number }) {
  return (
    <div className="fc-pairs">
      <div className="fc-head" style={rise(go, 0)}><span>{head[0]}</span><i /><span>{head[1]}</span></div>
      {rows.map(([a, b], k) => (
        <div key={a} className={k === hot ? "hot" : ""} style={rise(go, 0.3 + k * 0.3)}><b>{a}</b><i>→</i><b style={GOOD}>{b}</b></div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------- dar vuelta un %

/** El 16 y el 25 cambian de lugar; el % se queda donde está. */
function VueltaHook() {
  const { go, replay, n } = useReplay(250);
  const on = useLater(go, n, 900);
  const slide = (x: number): CSSProperties => ({ transform: on ? `translateX(${x}px)` : "none", transition: "transform .9s var(--ease)" });
  return (
    <Frame gap={16} {...{ go, n, replay }}>
      <div className="fc-swap" role="img" aria-label="16% de 25 pasa a ser 25% de 16" style={rise(go, 0)}>
        <b className="acc" style={slide(140)}>16</b><span>%</span><span className="muted">de</span><b className="sky" style={slide(-140)}>25</b>
      </div>
      <Note go={on} d={1}><span style={SKY}>25%</span> es un cuarto</Note>
      <Total go={on} d={1.5} left="16 ÷ 4" right="4" />
    </Frame>
  );
}

/** 16 × 25 cuadritos que giran y quedan 25 × 16. */
function VueltaWhy() {
  const { go, replay, n } = useReplay(300);
  const on = useLater(go, n, 1300);
  const u = 6.4, W = 25 * u, H = 16 * u, cx = 170, cy = 92;
  return (
    <Frame gap={8} {...{ go, n, replay }}>
      <svg className="nline" viewBox="0 0 340 196" role="img" aria-label="Un rectángulo de 16 por 25 girado es uno de 25 por 16, con los mismos 400 cuadritos">
        <defs><pattern id="fc-grid" width={u} height={u} patternUnits="userSpaceOnUse" x={cx - W / 2} y={cy - H / 2}><rect x="0.6" y="0.6" width={u - 1.2} height={u - 1.2} rx="1.2" className="fc-cell" /></pattern></defs>
        <g style={{ opacity: go ? 1 : 0, transformOrigin: `${cx}px ${cy}px`, transform: on ? "rotate(-90deg)" : "none", transition: "opacity .4s, transform 1.1s var(--ease)" }}>
          <rect x={cx - W / 2} y={cy - H / 2} width={W} height={H} fill="url(#fc-grid)" />
        </g>
        <g style={fade(go && !on, on ? 0 : 0.3)}>
          <text x={cx - W / 2 - 12} y={cy + 6} textAnchor="end" className="lbl acc">16</text>
          <text x={cx} y={cy + H / 2 + 22} textAnchor="middle" className="lbl fc-sky">25</text>
        </g>
        <g style={fade(on, 1)}>
          <text x={cx - H / 2 - 12} y={cy + 6} textAnchor="end" className="lbl fc-sky">25</text>
          <text x={cx + H / 2 + 12} y={cy + 6} className="lbl strong">400</text>
          <text x={cx + H / 2 + 12} y={cy + 24} className="lbl es-t">cuadritos</text>
          <text x={cx} y={cy + W / 2 + 20} textAnchor="middle" className="lbl acc">16</text>
        </g>
      </svg>
      <Total go={on} d={1.3} left="400 ÷ 100" right="4" />
    </Frame>
  );
}

function VueltaRule() {
  const { go, replay, n } = useReplay(200);
  return (
    <Frame {...{ go, n, replay }}>
      <Minis go={go} items={[
        { t: "12% de 75", mid: <><span style={ACC}>tres cuartos</span> de 12</>, end: <>12 ÷ 4 × 3 <span className="muted">=</span> <span style={GOOD}>9</span></> },
        { t: "12% de 250", mid: <><span style={ACC}>2,5 veces</span> 12</>, end: <>2,5 × 12 <span className="muted">=</span> <span style={GOOD}>30</span></> },
      ]} />
    </Frame>
  );
}

// ---------------------------------------------------------------- puntos o %

/** La barra de 20 pasa a 25: una medida en puntos y la otra contra los 20. */
function PuntosHook() {
  const { go, replay, n } = useReplay(250);
  const X = 20, u = 10; // 10 px por punto
  return (
    <Frame gap={10} {...{ go, n, replay }}>
      <svg className="nline" viewBox="0 0 340 128" role="img" aria-label="De 20% a 25%: 5 puntos más, que son un cuarto de los 20">
        <text x={X} y="20" className="lbl es-t" style={fade(go, 0)}>antes</text>
        <rect x={X} y="28" width={20 * u} height="30" rx="7" className="fc-base" style={{ transform: `scaleX(${go ? 1 : 0})`, transformOrigin: `${X}px 0`, transition: "transform .7s var(--ease)" }} />
        <text x={X + 10} y="49" className="lbl strong" style={fade(go, 0.4)}>20%</text>
        <text x={X} y="86" className="lbl es-t" style={fade(go, 0.8)}>ahora</text>
        <rect x={X} y="94" width={20 * u} height="30" rx="7" className="fc-base" style={fade(go, 0.8)} />
        <text x={X + 10} y="115" className="lbl strong" style={fade(go, 0.9)}>25%</text>
        <rect x={X + 20 * u + 2} y="94" width={5 * u} height="30" rx="7" className="fc-acc" style={{ transform: `scaleX(${go ? 1 : 0})`, transformOrigin: `${X + 20 * u}px 0`, transition: "transform .6s var(--ease) 1.2s" }} />
        <text x={X + 22.5 * u + 2} y="115" textAnchor="middle" className="lbl fc-on" style={fade(go, 1.6)}>+5</text>
      </svg>
      <div className="fc-cards">
        <div style={rise(go, 2)}><small>en puntos</small><b style={ACC}>5</b><span>25 − 20</span></div>
        <div style={rise(go, 2.6)}><small>en %</small><b style={GOOD}>25%</b><span>5 ÷ 20</span></div>
      </div>
    </Frame>
  );
}

/** 100 casillas: 20 de antes, en cuatro grupos de 5, y las 5 nuevas del mismo porte que un grupo. */
function PuntosWhy() {
  const { go, replay, n } = useReplay(300);
  const c = 15, X = 12, Y = 6;
  return (
    <Frame gap={10} {...{ go, n, replay }}>
      <svg className="nline" viewBox="0 0 340 166" role="img" aria-label="De 100 casillas había 20 y ahora hay 25: 5 nuevas, tantas como un grupo de los cuatro que había">
        {Array.from({ length: 100 }, (_, k) => {
          const col = Math.floor(k / 5), r = k % 5; // columnas de 5
          const band = col >= 10 ? 1 : 0, x = X + (col % 10) * c, y = Y + r * c + band * (5 * c + 4);
          const cls = col < 4 ? "fc-old" : col === 4 ? "fc-acc" : "fc-none";
          return <rect key={k} x={x + 1} y={y + 1} width={c - 2.4} height={c - 2.4} rx="3" className={cls} style={fade(go, col < 4 ? 0.2 + col * 0.12 : col === 4 ? 1.1 : 0)} />;
        })}
        <g style={fade(go, 1.5)}>
          <text x="184" y="40" className="lbl acc big">5 puntos</text>
          <text x="184" y="60" className="lbl es-t">5 más de cada 100</text>
        </g>
        <g style={fade(go, 2.3)}>
          <text x="184" y="112" className="lbl big good">25%</text>
          <text x="184" y="132" className="lbl es-t">5 nuevas por</text>
          <text x="184" y="149" className="lbl es-t">las 20 que había</text>
        </g>
      </svg>
    </Frame>
  );
}

function PuntosRule() {
  const { go, replay, n } = useReplay(200);
  return (
    <Frame title="un margen de 20%" {...{ go, n, replay }}>
      <Minis go={go} items={[
        { t: "sube 10%", mid: <>10% de 20 = 2</>, end: <>20 + 2 <span className="muted">=</span> <span style={GOOD}>22%</span></> },
        { t: "sube 10 puntos", mid: <>los puntos se suman tal cual</>, end: <>20 + 10 <span className="muted">=</span> <span style={GOOD}>30%</span></> },
      ]} />
    </Frame>
  );
}

// ---------------------------------------------------------------- dos cambios seguidos

function SucesivosHook() {
  const { go, replay, n } = useReplay(250);
  return (
    <Frame gap={8} {...{ go, n, replay }}>
      <Cols go={go} max={140} line={100} label="100 sube 20% y llega a 120; sube 10% y llega a 132" cols={[
        { v: "100", h: 100 }, { v: "120", h: 120, base: 100, step: "+20%" }, { v: "132", h: 132, base: 100, step: "+10%" },
      ]} />
      <Total go={go} d={2.6} left="20 + 10 + 2" right="32%" />
    </Frame>
  );
}

/** El cuadrado de 100 crece 20 al lado y 10 arriba: dos franjas y la esquina. */
function SucesivosWhy() {
  const { go, replay, n } = useReplay(300);
  const s = 124, w = 42, h = 26, X = 62, Y = 40, g = 3;
  const cell = (x: number, y: number, W: number, H: number, cls: string, d: number, from: string) => (
    <rect x={x} y={y} width={W} height={H} rx="6" className={cls} style={{ opacity: go ? 1 : 0, transform: go ? "none" : from, transition: `opacity .4s ${d}s, transform .7s var(--ease) ${d}s` }} />
  );
  return (
    <Frame gap={6} {...{ go, n, replay }}>
      <svg className="nline" viewBox="0 0 340 176" role="img" aria-label="100, una franja de 20, otra de 10 y una esquina de 2: 132">
        {cell(X, Y, s, s, "fc-base", 0, "none")}
        {cell(X + s + g, Y, w, s, "fc-acc", 0.7, "translateX(24px)")}
        {cell(X, Y - h - g, s, h, "fc-blue", 1.3, "translateY(-20px)")}
        {cell(X + s + g, Y - h - g, w, h, "fc-good", 2, "translate(16px,-16px)")}
        <text x={X + s / 2} y={Y + s / 2 + 8} textAnchor="middle" className="lbl big" style={fade(go, 0.2)}>100</text>
        <text x={X + s + g + w / 2} y={Y + s / 2 + 7} textAnchor="middle" className="lbl fc-on" style={fade(go, 1)}>20</text>
        <text x={X + s / 2} y={Y - g - 7} textAnchor="middle" className="lbl fc-on" style={fade(go, 1.6)}>10</text>
        <text x={X + s + g + w / 2} y={Y - g - 7} textAnchor="middle" className="lbl fc-on" style={fade(go, 2.3)}>2</text>
        <g style={fade(go, 2.5)}>
          <text x={X + s + w + 14} y="24" className="lbl good">20% de 10</text>
          <text x={X + s + w + 14} y="42" className="lbl es-t">la esquina</text>
        </g>
      </svg>
      <Total go={go} d={3} left="20 + 10 + 2" right="32%" />
    </Frame>
  );
}

function SucesivosRule() {
  const { go, replay, n } = useReplay(200);
  return (
    <Frame {...{ go, n, replay }}>
      <Minis go={go} items={[
        { t: "+20% y luego −20%", mid: <>suma 0 · producto 4, <span style={BAD}>se resta</span></>, end: <>0 − 4 <span className="muted">→</span> <span style={BAD}>−4%</span></> },
        { t: "−30% y luego −20%", mid: <>suma 50 · producto 6, <span style={ACC}>se devuelve</span></>, end: <>50 − 6 <span className="muted">→</span> <span style={BAD}>−44%</span></> },
      ]} />
    </Frame>
  );
}

// ---------------------------------------------------------------- volver al punto de partida

function VolverHook() {
  const { go, replay, n } = useReplay(250);
  return (
    <Frame gap={8} {...{ go, n, replay }}>
      <Cols go={go} max={134} line={100} label="100 sube 25% a 125 y baja 20% a 100" cols={[
        { v: "100", h: 100 }, { v: "125", h: 125, base: 100, step: "+25%" }, { v: "100", h: 100, step: "−20%", tone: "good" },
      ]} />
      <Total go={go} d={2.6} left="25 ÷ 125" right="20%" />
    </Frame>
  );
}

function VolverWhy() {
  const { go, replay, n } = useReplay(300);
  return (
    <Frame gap={16} {...{ go, n, replay }}>
      <Blocks go={go} a={4} b={1} top="para subir: 1 sobre 4 = 25%" bottom={<span style={GOOD}>para bajar: 1 sobre 5 = 20%</span>} />
    </Frame>
  );
}

/** Cuánto hay que subir según la caída (1 px cada 2%). */
function VolverRule() {
  const { go, replay, n } = useReplay(200);
  const rows: [string, number][] = [["10%", 11.1], ["20%", 25], ["50%", 100], ["80%", 400]];
  return (
    <Frame {...{ go, n, replay }}>
      <div className="fc-fall">
        <span className="eyebrow" style={rise(go, 0)}>si cae</span><span className="eyebrow" style={rise(go, 0)}>tiene que subir</span>
        {rows.map(([fall, up], k) => [
          <b key={`${fall}a`} style={{ ...BAD, ...rise(go, 0.3 + k * 0.5) }}>{fall}</b>,
          <div key={`${fall}b`} style={fade(go, 0.3 + k * 0.5)}>
            <i style={{ width: go ? `${(up / 400) * 62}%` : 0, transition: `width .8s var(--ease) ${0.4 + k * 0.5}s` }} />
            <b style={GOOD}>{String(up).replace(".", ",")}%</b>
          </div>,
        ])}
      </div>
    </Frame>
  );
}

// ---------------------------------------------------------------- markup y margen

/** Costo 100 y ganancia 25: la misma ganancia contra cada uno. */
function MarkupHook() {
  const { go, replay, n } = useReplay(250);
  return (
    <Frame gap={18} {...{ go, n, replay }}>
      <div className="fc-price" role="img" aria-label="Costo 100 más ganancia 25 es precio 125">
        <span style={rise(go, 0.1)}><small>costo</small>100</span><span className="on" style={rise(go, 0.7)}><small>ganancia</small>25</span>
        <em style={fade(go, 1.1)}>precio 125</em>
      </div>
      <div className="fc-cards">
        <div style={rise(go, 1.6)}><small>markup</small><b style={ACC}>25%</b><span>25 ÷ 100</span></div>
        <div style={rise(go, 2.3)}><small>margen</small><b style={GOOD}>20%</b><span>25 ÷ 125</span></div>
      </div>
    </Frame>
  );
}

function MarkupWhy() {
  const { go, replay, n } = useReplay(300);
  return (
    <Frame gap={16} {...{ go, n, replay }}>
      <Blocks go={go} a={4} b={1} aLabel="25" bLabel="25" top="sobre el costo: 1 de 4 = 25%" bottom={<span style={GOOD}>sobre el precio: 1 de 5 = 20%</span>} />
    </Frame>
  );
}

/** El precio en 5 partes de 2.000: 3 son costo y 2 margen. */
function MarkupRule() {
  const { go, replay, n } = useReplay(200);
  return (
    <Frame gap={16} {...{ go, n, replay }}>
      <Blocks go={go} a={3} b={2} aLabel="2.000" bLabel="2.000" top="costo 6.000 = 60%" bottom={<span style={GOOD}>precio 10.000 = 100%</span>} />
      <Note go={go} d={2.4}>Sumarle 40% al costo da 8.400 y un margen de <span style={BAD}>28,6%</span></Note>
    </Frame>
  );
}

// ---------------------------------------------------------------- P/E y rendimiento

/** Precio 20 en veinte monedas; la empresa gana una al año. */
function PeHook() {
  const { go, replay, n } = useReplay(250);
  return (
    <Frame gap={14} {...{ go, n, replay }}>
      <Note go={go} d={0}>pagas 20</Note>
      <div className="fc-coins" role="img" aria-label="Veinte monedas pagadas; una vuelve cada año">
        {Array.from({ length: 20 }, (_, k) => <i key={k} className={k === 0 ? "on" : ""} style={{ ...rise(go, 0.1 + k * 0.03) }}>{k === 0 ? "1" : ""}</i>)}
      </div>
      <Note go={go} d={1}>y la empresa gana <span style={GOOD}>1</span> al año</Note>
      <Total go={go} d={1.7} left="1 ÷ 20 = 5 ÷ 100" right="5%" />
    </Frame>
  );
}

/** El precio partido en años de utilidad: 20 partes de 5% contra 10 partes de 10%. */
function PeWhy() {
  const { go, replay, n } = useReplay(300);
  const strip = (m: number, y: string, d: number) => (
    <div className="ct-strip-row" style={rise(go, d)}>
      <span>P/E {m}: {m} años de utilidad</span>
      <div className="fc-years">{Array.from({ length: m }, (_, k) => <i key={k} className={k ? "" : "on"} style={fade(go, d + 0.1 + k * 0.03)} />)}</div>
      <span className="fc-one" style={{ width: `${100 / m}%`, ...fade(go, d + 0.9) }}><b style={GOOD}>{y}</b></span>
    </div>
  );
  return (
    <Frame gap={18} {...{ go, n, replay }}>
      {strip(20, "5%", 0.1)}
      {strip(10, "10%", 1.5)}
      <Note go={go} d={2.9}>Más caro el múltiplo, menos rinde</Note>
    </Frame>
  );
}

function PeRule() {
  const { go, replay, n } = useReplay(200);
  return <Frame {...{ go, n, replay }}><Pairs go={go} head={["P/E", "rinde"]} hot={2} rows={[["8", "12,5%"], ["10", "10%"], ["12,5", "8%"], ["20", "5%"], ["25", "4%"], ["40", "2,5%"]]} /></Frame>;
}

// ---------------------------------------------------------------- renta perpetua

/** 100 al año en fila que no termina, y las 20 veces. */
function GordonHook() {
  const { go, replay, n } = useReplay(250);
  return (
    <Frame gap={18} {...{ go, n, replay }}>
      <div className="fc-flow" role="img" aria-label="100 cada año, para siempre">
        {[1, 2, 3, 4, 5].map((y, k) => <span key={y} style={{ ...rise(go, 0.1 + k * 0.18), "--o": 1 - k * 0.17 } as CSSProperties}><b>{k === 4 ? "…" : "100"}</b><small>{k === 4 ? "∞" : `año ${y}`}</small></span>)}
      </div>
      <Note go={go} d={1.3}>tasa 5% <span className="muted">→</span> 100 ÷ 5 = <span style={ACC}>20 veces</span></Note>
      <Total go={go} d={2} left="100 × 20" right="2.000" />
    </Frame>
  );
}

/** El fondo de 2.000 no baja: cada año entrega 100. */
function GordonWhy() {
  const { go, replay, n } = useReplay(300);
  return (
    <Frame gap={12} {...{ go, n, replay }}>
      <svg className="nline" viewBox="0 0 340 168" role="img" aria-label="2.000 al 5% entregan 100 cada año y siguen siendo 2.000">
        {[0, 1, 2].map((k) => {
          const x = 22 + k * 108, d = 0.1 + k * 0.9;
          return (
            <g key={k}>
              <g style={fade(go, d)}>
                <rect x={x} y="84" width="80" height="62" rx="10" className="fc-base" />
                <text x={x + 40} y="122" textAnchor="middle" className="lbl strong">2.000</text>
                <text x={x + 40} y="164" textAnchor="middle" className="lbl es-t">año {k + 1}</text>
              </g>
              <path d={`M ${x + 40} 80 L ${x + 40} 54`} className="jump good" style={draw(go, 30, d + 0.4, 0.4)} />
              <g style={rise(go, d + 0.6)}>
                <rect x={x + 14} y="16" width="52" height="32" rx="16" className="fc-good" />
                <text x={x + 40} y="38" textAnchor="middle" className="lbl fc-on">100</text>
              </g>
            </g>
          );
        })}
      </svg>
      <Note go={go} d={2.9}>Sale el 5% y los 2.000 quedan enteros</Note>
    </Frame>
  );
}

/** La tasa de 8 puntos menos los 3 que pone el crecimiento. */
function GordonRule() {
  const { go, replay, n } = useReplay(200);
  const off = useLater(go, n, 1200);
  return (
    <Frame gap={14} {...{ go, n, replay }}>
      <Note go={go} d={0}>tasa 8%, el flujo crece 3%</Note>
      <div className="fc-rate" role="img" aria-label="8 menos 3 quedan 5">
        {Array.from({ length: 8 }, (_, k) => <i key={k} className={k > 4 ? (off ? "off" : "") : off ? "on" : ""} style={rise(go, k * 0.06)}>{k > 4 && off ? "−1" : "1"}</i>)}
      </div>
      <Note go={off} d={0.6}>8 − 3 = 5 <span className="muted">→</span> 100 ÷ 5 = <span style={ACC}>20 veces</span></Note>
      <Total go={off} d={1.2} left="100 × 20" right="2.000" />
    </Frame>
  );
}

// ---------------------------------------------------------------- raíz cuadrada aproximada

/** De 36 a 49 hay 13 pasos; 39 está a 3 (20 px por unidad). */
function RaizapHook() {
  const { go, replay, n } = useReplay(250);
  const x = (v: number) => 40 + (v - 36) * 20;
  const mark = (v: number, top: string, bottom: string, cls: string, d: number) => (
    <g style={fade(go, d)}>
      <circle cx={x(v)} cy="66" r="6" className={`dot ${cls}`} />
      <text x={x(v)} y="44" textAnchor="middle" className={`lbl ${cls || "strong"}`}>{top}</text>
      <text x={x(v)} y="94" textAnchor="middle" className={`lbl ${cls || "strong"}`}>{bottom}</text>
    </g>
  );
  return (
    <Frame gap={8} {...{ go, n, replay }}>
      <svg className="nline" viewBox="0 0 340 122" role="img" aria-label="39 está 3 pasos después de 36, cuya raíz es 6">
        <text x="6" y="16" className="lbl es-t" style={fade(go, 0)}>el número</text>
        <line x1="20" y1="66" x2="320" y2="66" className="axis" />
        {Array.from({ length: 14 }, (_, k) => <line key={k} x1={x(36 + k)} y1="61" x2={x(36 + k)} y2="71" className="tick" style={{ opacity: 0.4 }} />)}
        {mark(36, "36", "6", "", 0.2)}
        {mark(49, "49", "7", "", 0.5)}
        <path d={`M ${x(36)} 66 L ${x(39)} 66`} className="seg27" style={draw(go, 62, 1, 0.6)} />
        {mark(39, "39", "¿?", "good", 1.4)}
        <text x="6" y="118" className="lbl es-t" style={fade(go, 0)}>su raíz</text>
      </svg>
      <Note go={go} d={2}>sobran 3 · 3 ÷ 12 = <span style={ACC}>0,25</span></Note>
      <Total go={go} d={2.6} left="6 + 0,25" right="6,25" />
    </Frame>
  );
}

/** El cuadrado de 6 × 6 con sus dos franjas de 0,25 (dibujadas más anchas) y la esquina. */
function RaizapWhy() {
  const { go, replay, n } = useReplay(300);
  const s = 120, t = 20, X = 54, Y = 38;
  return (
    <Frame gap={4} {...{ go, n, replay }}>
      <svg className="nline" viewBox="0 0 340 178" role="img" aria-label="Un cuadrado de 6 por 6 con dos franjas delgadas que suman 3">
        <rect x={X} y={Y} width={s} height={s} rx="5" className="fc-base" style={fade(go, 0)} />
        <text x={X + s / 2} y={Y + s / 2 + 8} textAnchor="middle" className="lbl big" style={fade(go, 0.2)}>36</text>
        <text x={X - 10} y={Y + s / 2 + 6} textAnchor="end" className="lbl strong" style={fade(go, 0.3)}>6</text>
        <text x={X + s / 2} y={Y + s + 19} textAnchor="middle" className="lbl strong" style={fade(go, 0.3)}>6</text>
        <rect x={X} y={Y - t - 2} width={s} height={t} rx="4" className="fc-acc" style={{ opacity: go ? 1 : 0, transform: go ? "none" : "translateY(-14px)", transition: "opacity .4s .9s, transform .7s var(--ease) .9s" }} />
        <rect x={X + s + 2} y={Y} width={t} height={s} rx="4" className="fc-acc" style={{ opacity: go ? 1 : 0, transform: go ? "none" : "translateX(14px)", transition: "opacity .4s 1.3s, transform .7s var(--ease) 1.3s" }} />
        <rect x={X + s + 2} y={Y - t - 2} width={t} height={t} rx="4" className="fc-hole" style={fade(go, 2.6)} />
        <g style={fade(go, 1.8)}>
          <text x="212" y="72" className="lbl acc">6 + 6 = 12 de largo</text>
          <text x="212" y="92" className="lbl es-t">para repartir 3</text>
        </g>
        <g style={fade(go, 2.3)}>
          <text x="212" y="128" className="lbl big acc">3 ÷ 12 = 0,25</text>
          <text x="212" y="147" className="lbl es-t">de ancho</text>
        </g>
        <text x={X + s + t + 10} y={Y - 8} className="lbl es-t" style={fade(go, 2.7)}>la esquina casi no pesa</text>
      </svg>
    </Frame>
  );
}

function RaizapRule() {
  const { go, replay, n } = useReplay(200);
  return (
    <>
      <div key={n} className="chain num fc-chain">
        <span className="eyebrow" style={rise(go, 0)}>raíz de 252</span>
        <div className="chain-row" style={rise(go, 0.3)}><b>16 × 16 = 256</b></div>
        <div className="chain-step" style={fade(go, 0.8)}>↓ faltan 4</div>
        <div className="chain-row" style={rise(go, 1)}><b>4 ÷ 32 = <span style={ACC}>0,125</span></b></div>
        <div className="chain-step" style={fade(go, 1.6)}>↓ se resta</div>
        <div className="chain-row" style={rise(go, 1.8)}><b>16 − 0,125 = <span style={GOOD}>15,875</span></b></div>
      </div>
      <button className="replay" onClick={replay}>Repetir</button>
    </>
  );
}

// ---------------------------------------------------------------- crecer poco, varios años

/** Cinco escalones de 2 y, arriba, lo que falta para el real. */
function LinealHook() {
  const { go, replay, n } = useReplay(250);
  const u = 11, floor = 140;
  return (
    <Frame gap={8} {...{ go, n, replay }}>
      <svg className="nline" viewBox="0 0 340 166" role="img" aria-label="Cinco años de 2% suman 10%; el real es 10,41%">
        {[1, 2, 3, 4, 5].map((y, k) => {
          const x = 20 + k * 62, real = ((1.02 ** y) - 1) * 100;
          return (
            <g key={y}>
              {Array.from({ length: y }, (_, j) => <rect key={j} x={x} y={floor - (j + 1) * 2 * u + 1} width="50" height={2 * u - 2} rx="4" className={j === y - 1 ? "fc-acc" : "fc-base"} style={rise(go, 0.2 + k * 0.35)} />)}
              <rect x={x} y={floor - real * u} width="50" height={Math.max(0, (real - 2 * y) * u - 0.5)} rx="1.5" className="fc-bad" style={fade(go, 2.4)} />
              <text x={x + 25} y={floor + 20} textAnchor="middle" className="lbl es-t" style={fade(go, 0.2 + k * 0.35)}>año {y}</text>
            </g>
          );
        })}
        <text x="20" y="22" className="lbl es-t" style={fade(go, 2.6)}>lo rojo es lo que falta: 0,41</text>
      </svg>
      <Total go={go} d={2.8} left="5 × 2" right="10%" />
    </Frame>
  );
}

/** 5% dos veces: dos franjas de 5 y una esquina de 0,25, a escala. */
function LinealWhy() {
  const { go, replay, n } = useReplay(300);
  const s = 130, t = 6.5, X = 44, Y = 26;
  return (
    <Frame gap={6} {...{ go, n, replay }}>
      <svg className="nline" viewBox="0 0 340 170" role="img" aria-label="Dos franjas de 5 y una esquina de 0,25 sobre un cuadrado de 100">
        <rect x={X} y={Y} width={s} height={s} rx="5" className="fc-base" style={fade(go, 0)} />
        <text x={X + s / 2} y={Y + s / 2 + 8} textAnchor="middle" className="lbl big" style={fade(go, 0.2)}>100</text>
        <rect x={X} y={Y - t - 1.5} width={s} height={t} rx="2" className="fc-acc" style={fade(go, 0.8)} />
        <rect x={X + s + 1.5} y={Y} width={t} height={s} rx="2" className="fc-acc" style={fade(go, 1.2)} />
        <rect x={X + s + 1.5} y={Y - t - 1.5} width={t} height={t} rx="1.5" className="fc-bad" style={fade(go, 2)} />
        <circle cx={X + s + 4.8} cy={Y - 4.8} r="13" className="fc-ring" style={fade(go, 2.2)} />
        <text x="214" y="27" className="lbl bad" style={fade(go, 2.2)}>0,25</text>
        <text x="214" y="46" className="lbl es-t" style={fade(go, 2.2)}>la esquina</text>
        <text x="214" y="92" className="lbl acc big" style={fade(go, 1.4)}>5 + 5</text>
        <text x="214" y="111" className="lbl es-t" style={fade(go, 1.4)}>las dos franjas</text>
      </svg>
      <Total go={go} d={2.7} left="5% dos veces" right="10,25%" />
    </Frame>
  );
}

function LinealRule() {
  const { go, replay, n } = useReplay(200);
  return (
    <Frame {...{ go, n, replay }}>
      <Minis go={go} items={[
        { t: "3% por 5 años", mid: <>5 × 3 = 15 · la mitad de 15% de 15 ≈ <span style={ACC}>1,1</span></>, end: <>15 + 1,1 <span className="muted">=</span> <span style={GOOD}>16,1%</span></> },
        { t: "subió 6% en 2 años", mid: <>al revés, divide</>, end: <>6 ÷ 2 <span className="muted">=</span> <span style={GOOD}>3%</span></> },
      ]} />
    </Frame>
  );
}

export const CORTAS_VISUALS: Record<string, () => ReactElement> = {
  "vuelta-hook": VueltaHook, "vuelta-why": VueltaWhy, "vuelta-rule": VueltaRule,
  "puntos-hook": PuntosHook, "puntos-why": PuntosWhy, "puntos-rule": PuntosRule,
  "sucesivos-hook": SucesivosHook, "sucesivos-why": SucesivosWhy, "sucesivos-rule": SucesivosRule,
  "volver-hook": VolverHook, "volver-why": VolverWhy, "volver-rule": VolverRule,
  "markup-hook": MarkupHook, "markup-why": MarkupWhy, "markup-rule": MarkupRule,
  "pe-hook": PeHook, "pe-why": PeWhy, "pe-rule": PeRule,
  "gordon-hook": GordonHook, "gordon-why": GordonWhy, "gordon-rule": GordonRule,
  "raizap-hook": RaizapHook, "raizap-why": RaizapWhy, "raizap-rule": RaizapRule,
  "lineal-hook": LinealHook, "lineal-why": LinealWhy, "lineal-rule": LinealRule,
};
