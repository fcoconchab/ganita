// Visuales animados de reuniones y vida diaria (hito C·3).
// Todas las cuentas que aparecen acá están verificadas en tests/diarias.test.ts.
import type { CSSProperties, ReactElement, ReactNode } from "react";
import { ACC, GOOD, fade, rise, useReplay } from "./kit";
import { BAD, Note, Pairs, SKY } from "./visualsCortas";
import { Frame, Minis, Total, draw, useLater } from "./visualsCuentas";

/** Se estira desde la izquierda. */
const growX = (go: boolean, x: number, d: number, dur = 0.7): CSSProperties => ({ transform: `scaleX(${go ? 1 : 0})`, transformOrigin: `${x}px 0`, transition: `transform ${dur}s var(--ease) ${d}s` });
const Eq = () => <span className="muted">=</span>;

// ---------------------------------------------------------------- contar hacia arriba

/** Los dos saltos del cajero: 467 → 500 → 832. */
function ArribaHook() {
  const { go, replay, n } = useReplay(250);
  const stop = (x: number, v: string, d: number, cls = "") => (
    <g style={fade(go, d)}><circle cx={x} cy="96" r="6" className={`dot ${cls}`} /><text x={x} y="124" textAnchor="middle" className="lbl strong md-stop">{v}</text></g>
  );
  return (
    <Frame gap={6} {...{ go, n, replay }}>
      <svg className="nline" viewBox="0 0 340 134" role="img" aria-label="De 467 a 500 hay 33; de 500 a 832 hay 332">
        <line x1="24" y1="96" x2="316" y2="96" className="axis" />
        {stop(40, "467", 0.1)}
        <path d="M 40 88 Q 81 34 122 88" className="jump acc" style={draw(go, 130, 0.5)} />
        <text x="81" y="48" textAnchor="middle" className="lbl acc md-hop" style={fade(go, 0.9)}>+33</text>
        {stop(122, "500", 1)}
        <path d="M 122 88 Q 211 -14 300 88" className="jump good" style={draw(go, 260, 1.4)} />
        <text x="211" y="26" textAnchor="middle" className="lbl good md-hop" style={fade(go, 1.9)}>+332</text>
        {stop(300, "832", 2, "good")}
      </svg>
      <Total go={go} d={2.5} left="33 + 332" right="365" />
    </Frame>
  );
}

/** Las dos barras a escala (0,35 px por unidad): la diferencia es lo que sobresale, partido en 500. */
function ArribaWhy() {
  const { go, replay, n } = useReplay(300);
  const u = 0.35, X = 20, x = (v: number) => X + v * u;
  return (
    <Frame gap={8} {...{ go, n, replay }}>
      <svg className="nline" viewBox="0 0 340 158" role="img" aria-label="832 es 467 más 33 más 332">
        <rect x={X} y="10" width={832 * u} height="38" rx="8" className="fc-base" style={growX(go, X, 0)} />
        <text x={X + 12} y="35" className="lbl strong" style={fade(go, 0.4)}>832</text>
        <rect x={X} y="62" width={467 * u - 1} height="38" rx="8" className="fc-old" style={growX(go, X, 0.6)} />
        <text x={X + 12} y="87" className="lbl strong" style={fade(go, 1)}>467</text>
        <rect x={x(467) + 1} y="62" width={33 * u - 2} height="38" rx="4" className="fc-acc" style={growX(go, x(467), 1.2, 0.4)} />
        <rect x={x(500) + 1} y="62" width={332 * u - 1} height="38" rx="8" className="fc-good" style={growX(go, x(500), 1.7)} />
        <text x={x(666)} y="87" textAnchor="middle" className="lbl fc-on" style={fade(go, 2.1)}>332</text>
        <line x1={x(500)} y1="54" x2={x(500)} y2="112" className="fc-ref" style={fade(go, 1.5)} />
        <text x={x(500)} y="130" textAnchor="middle" className="lbl strong" style={fade(go, 1.5)}>500</text>
        <text x={x(484)} y="152" textAnchor="middle" className="lbl acc" style={fade(go, 1.5)}>33 para llegar</text>
      </svg>
    </Frame>
  );
}

function ArribaRule() {
  const { go, replay, n } = useReplay(200);
  return (
    <Frame {...{ go, n, replay }}>
      <Minis go={go} items={[
        { t: "de $13.640 a $20.000", mid: <><span style={ACC}>360</span> hasta 14.000 y 6.000 más</>, end: <>360 + 6.000 <Eq /> <span style={GOOD}>6.360</span></> },
        { t: "de 9:40 a 13:15", mid: <><span style={ACC}>20</span> hasta las 10:00, 3 horas y 15</>, end: <>20 + 180 + 15 <Eq /> <span style={GOOD}>215</span></> },
      ]} />
    </Frame>
  );
}

// ---------------------------------------------------------------- % de un %

/** El embudo: 100, después 40, después 12. */
function PctpctHook() {
  const { go, replay, n } = useReplay(250);
  const rows: [number, string, string, string][] = [[100, "visitan", "", "gray"], [40, "agregan", "40%", "acc"], [12, "compran", "30% de esos", "good"]];
  return (
    <Frame gap={14} {...{ go, n, replay }}>
      <div className="md-funnel" role="img" aria-label="De 100 que visitan, 40 agregan y 12 compran">
        {rows.map(([v, who, pct, tone], k) => (
          <div key={who} style={fade(go, k * 0.8)}>
            {pct && <small className={tone}>{pct}</small>}
            <i className={tone} style={{ width: go ? `${v}%` : "100%", transition: `width .8s var(--ease) ${0.1 + k * 0.8}s` }}><b>{v}</b></i>
            <span>{who}</span>
          </div>
        ))}
      </div>
      <Total go={go} d={2.7} left="3 × 4" right="12%" />
    </Frame>
  );
}

/** 100 cuadritos: 4 columnas son el 40% y 3 filas de ellas el 30% de eso. */
function PctpctWhy() {
  const { go, replay, n } = useReplay(300);
  const c = 16, X = 12, Y = 6;
  return (
    <Frame gap={8} {...{ go, n, replay }}>
      <svg className="nline" viewBox="0 0 340 172" role="img" aria-label="De 100 cuadritos, 40 en 4 columnas; 3 filas de esas columnas son 12">
        {Array.from({ length: 100 }, (_, k) => {
          const col = k % 10, r = Math.floor(k / 10), inA = col < 4, inB = inA && r < 3;
          const box = { x: X + col * c + 1, y: Y + r * c + 1, width: c - 2.4, height: c - 2.4, rx: 3 };
          return (
            <g key={k}>
              <rect {...box} className="fc-none" />
              {inA && <rect {...box} className="fc-acc" style={fade(go, 0.3 + col * 0.14)} />}
              {inB && <rect {...box} className="md-good" style={fade(go, 1.5 + r * 0.18)} />}
            </g>
          );
        })}
        <g style={fade(go, 0.9)}><text x="190" y="128" className="lbl acc big">40%</text><text x="190" y="147" className="lbl es-t">4 columnas</text></g>
        <g style={fade(go, 2.2)}><text x="190" y="34" className="lbl good big">3 × 4 = 12</text><text x="190" y="53" className="lbl es-t">el 30% de ellas</text></g>
      </svg>
      <Total go={go} d={2.8} left="30% del 40%" right="12%" />
    </Frame>
  );
}

function PctpctRule() {
  const { go, replay, n } = useReplay(200);
  return (
    <Frame {...{ go, n, replay }}>
      <Minis go={go} items={[
        { t: "25% del 60%", mid: <>25 × 60 = 1.5<span style={ACC}>00</span>, sin dos ceros</>, end: <span style={GOOD}>15%</span> },
        { t: "2.000 visitas, 40% y 25%", mid: <>40% × 25% = <span style={ACC}>10%</span></>, end: <>10% de 2.000 <Eq /> <span style={GOOD}>200</span></> },
      ]} />
    </Frame>
  );
}

// ---------------------------------------------------------------- puntos base

/** El 1% (20 millones) en cuatro partes de 25 puntos base. */
function PbHook() {
  const { go, replay, n } = useReplay(250);
  return (
    <Frame gap={14} {...{ go, n, replay }}>
      <div className="md-quarter" role="img" aria-label="100 puntos base son 20 millones; 25 son 5 millones">
        <em style={rise(go, 0)}>1% <Eq /> 100 puntos base <Eq /> 20 millones</em>
        {[0, 1, 2, 3].map((k) => <span key={k} className={k ? "" : "on"} style={rise(go, 0.5 + k * 0.15)}><b>5</b><small>25 pb</small></span>)}
      </div>
      <Total go={go} d={1.7} left="20 ÷ 4" right="5 millones" />
    </Frame>
  );
}

/** La regla de 4% a 5%, con 100 marcas; de 4% a 4,25% hay 25. */
function PbWhy() {
  const { go, replay, n } = useReplay(300);
  const X = 20, u = 3, y = 92;
  return (
    <Frame gap={4} {...{ go, n, replay }}>
      <svg className="nline" viewBox="0 0 340 158" role="img" aria-label="Entre 4% y 5% hay 100 puntos base; entre 4% y 4,25% hay 25">
        <rect x={X} y={y - 34} width={25 * u} height="34" className="fc-acc" style={growX(go, X, 1)} />
        {Array.from({ length: 101 }, (_, k) => (
          <line key={k} x1={X + k * u} x2={X + k * u} y1={y} y2={y - (k % 25 === 0 ? 34 : k % 5 === 0 ? 20 : 12)} className={k % 25 === 0 ? "md-tick on" : "md-tick"} style={fade(go, k * 0.006)} />
        ))}
        <line x1={X} x2={X + 100 * u} y1={y} y2={y} className="axis" />
        {[["4%", 0], ["4,25%", 25], ["4,5%", 50], ["4,75%", 75], ["5%", 100]].map(([t, k]) => <text key={t} x={X + Number(k) * u} y={y + 24} textAnchor="middle" className={`lbl ${k === 25 ? "acc" : "strong"}`} style={fade(go, 0.7)}>{t}</text>)}
        <text x={X + 12.5 * u} y={y - 44} textAnchor="middle" className="lbl acc md-hop" style={fade(go, 1.5)}>25 pb</text>
        <g style={fade(go, 2)}>
          <path d={`M ${X} 128 v 8 h ${100 * u} v -8`} className="jump" />
          <text x="170" y="156" textAnchor="middle" className="lbl strong">100 puntos base</text>
        </g>
      </svg>
    </Frame>
  );
}

function PbRule() {
  const { go, replay, n } = useReplay(200);
  return (
    <Frame {...{ go, n, replay }}>
      <Minis go={go} items={[
        { t: "75 pb de 8.000 millones", mid: <>1% son <span style={ACC}>80</span></>, end: <>80 × 0,75 <Eq /> <span style={GOOD}>60</span></> },
        { t: "de 4,75% a 5,25%", mid: <>5,25 − 4,75 = <span style={ACC}>0,5</span></>, end: <>0,5 × 100 <Eq /> <span style={GOOD}>50 pb</span></> },
      ]} />
    </Frame>
  );
}

// ---------------------------------------------------------------- por persona y al mes

/** Los números por un lado y las palabras por otro. */
function PercapHook() {
  const { go, replay, n } = useReplay(250);
  const col = (tone: CSSProperties, top: string, bot: string, res: string, d: number) => (
    <div className="md-over">
      <b style={rise(go, 0)}>{top}</b><i style={fade(go, 0.2)} /><b style={rise(go, 0.3)}>{bot}</b>
      <em style={{ ...tone, ...rise(go, d) }}>{res}</em>
    </div>
  );
  return (
    <Frame gap={14} {...{ go, n, replay }}>
      <div className="md-overs" role="img" aria-label="3.600 millones dividido en 20 mil: 180 y mil">
        {col(ACC, "3.600", "20", "180", 0.9)}
        {col(SKY, "millones", "mil", "mil", 1.5)}
      </div>
      <Total go={go} d={2.2} left="por cliente" right="$180.000" />
    </Frame>
  );
}

/** 1.000.000 ÷ 1.000: tres ceros se van con tres ceros. */
function PercapWhy() {
  const { go, replay, n } = useReplay(300);
  const cut = useLater(go, n, 1100);
  const gone = <span className={`md-gone${cut ? " cut" : ""}`}>000</span>;
  return (
    <Frame gap={14} {...{ go, n, replay }}>
      <div className="md-zeros" role="img" aria-label="1.000.000 dividido por 1.000 es 1.000">
        <b style={rise(go, 0)}>1.000.{gone}</b><small style={rise(go, 0)}>un millón</small>
        <i style={fade(go, 0.3)} />
        <b style={rise(go, 0.4)}>1.{gone}</b><small style={rise(go, 0.4)}>mil</small>
      </div>
      <Total go={cut} d={0.6} left="queda" right="1.000" />
    </Frame>
  );
}

function PercapRule() {
  const { go, replay, n } = useReplay(200);
  return (
    <Frame gap={6} {...{ go, n, replay }}>
      <div className="md-wide"><Pairs go={go} head={["divides", "queda en"]} rows={[["millones ÷ mil", "mil"], ["mil millones ÷ millones", "mil"], ["millones ÷ millones", "pesos"]]} /></div>
      <Note go={go} d={1.5}>al mes, divide por 12</Note>
      <Total go={go} d={1.9} left="180.000 ÷ 12" right="15.000" />
    </Frame>
  );
}

// ---------------------------------------------------------------- velocidad media

/** El mismo camino de 120 km, partido en horas: 2 de 60 y 3 de 40. */
function VelmedHook() {
  const { go, replay, n } = useReplay(250);
  const road = (label: string, h: number, km: number, cls: string, d: number) => (
    <div className="md-road">
      <span style={rise(go, d)}>{label}</span>
      <div style={{ gridTemplateColumns: `repeat(${h}, minmax(0, 1fr))` }}>{Array.from({ length: h }, (_, k) => <i key={k} className={cls} style={rise(go, d + 0.3 + k * 0.35)}><b>{km}</b><small>1 h</small></i>)}</div>
    </div>
  );
  return (
    <Frame gap={14} {...{ go, n, replay }}>
      {road("ida a 60 km/h: 120 km", 2, 60, "sky", 0)}
      {road("vuelta a 40 km/h: 120 km", 3, 40, "acc", 1.1)}
      <Total go={go} d={2.7} left="240 ÷ 5 horas" right="48" />
    </Frame>
  );
}

/** Cinco horas, una columna cada una: el promedio de las cinco es 48. */
function VelmedWhy() {
  const { go, replay, n } = useReplay(300);
  const X = 34, w = 44, floor = 140, u = 1.9;
  return (
    <Frame gap={4} {...{ go, n, replay }}>
      <svg className="nline" viewBox="0 0 340 172" role="img" aria-label="Dos horas a 60 y tres a 40: el promedio es 48">
        {[60, 60, 40, 40, 40].map((v, k) => (
          <g key={k}>
            <rect x={X + k * (w + 6)} y={floor - v * u} width={w} height={v * u} rx="7" className={v === 60 ? "fc-blue" : "fc-acc"}
              style={{ transformBox: "fill-box", transformOrigin: "50% 100%", transform: go ? "none" : "scaleY(0)", transition: `transform .6s var(--ease) ${0.15 + k * 0.22}s` }} />
            <text x={X + k * (w + 6) + w / 2} y={floor - 12} textAnchor="middle" className="lbl fc-on" style={fade(go, 0.5 + k * 0.22)}>{v}</text>
            <text x={X + k * (w + 6) + w / 2} y={floor + 21} textAnchor="middle" className="lbl es-t" style={fade(go, 0.3 + k * 0.22)}>hora {k + 1}</text>
          </g>
        ))}
        <line x1="22" x2="286" y1={floor - 48 * u} y2={floor - 48 * u} className="md-mean" style={draw(go, 270, 1.8)} />
        <text x="292" y={floor - 48 * u + 7} className="lbl big good" style={fade(go, 2.3)}>48</text>
      </svg>
      <Note go={go} d={2.6}>(60 + 60 + 40 + 40 + 40) ÷ 5 = <span style={GOOD}>48</span></Note>
    </Frame>
  );
}

/** En 6 horas uno hace 1 tarea y el otro 2: tres tareas, 2 horas cada una. */
function VelmedRule() {
  const { go, replay, n } = useReplay(200);
  const lane = (label: string, parts: number, d: number, cls: string) => (
    <div className="md-road">
      <span style={rise(go, d)}>{label}</span>
      <div style={{ gridTemplateColumns: `repeat(${parts}, minmax(0, 1fr))` }}>{Array.from({ length: parts }, (_, k) => <i key={k} className={cls} style={rise(go, d + 0.3 + k * 0.3)}><b>{parts === 1 ? "1 tarea" : `tarea ${k + 1}`}</b></i>)}</div>
    </div>
  );
  return (
    <Frame title="en 6 horas" gap={12} {...{ go, n, replay }}>
      {lane("el que demora 6", 1, 0.2, "sky")}
      {lane("el que demora 3", 2, 1, "acc")}
      <Total go={go} d={2.2} left="6 ÷ 3 tareas" right="2 horas" />
    </Frame>
  );
}

// ---------------------------------------------------------------- comparar fracciones

const Fr = ({ a, b, cls = "" }: { a: string; b: string; cls?: string }) => <span className={`md-fr ${cls}`}><b>{a}</b><i /><b>{b}</b></span>;

/** Las dos diagonales y su producto, cada uno sobre su numerador. */
function ComparaHook() {
  const { go, replay, n } = useReplay(250);
  const f = (x: number, a: string, b: string, cls: string) => (
    <g>
      <text x={x} y="78" textAnchor="middle" className={`md-big ${cls}`}>{a}</text>
      <line x1={x - 24} x2={x + 24} y1="92" y2="92" className="axis" />
      <text x={x} y="128" textAnchor="middle" className="md-big">{b}</text>
    </g>
  );
  return (
    <Frame gap={6} {...{ go, n, replay }}>
      <svg className="nline" viewBox="0 0 340 140" role="img" aria-label="7 por 14 es 98 y 11 por 9 es 99: gana 11/14">
        <g style={fade(go, 0)}>{f(92, "7", "9", "acc")}{f(248, "11", "14", "sky")}</g>
        <path d="M 112 70 L 222 114" className="jump acc" style={draw(go, 120, 0.6)} />
        <path d="M 222 70 L 112 114" className="jump md-sky" style={draw(go, 120, 1.5)} />
        <text x="92" y="34" textAnchor="middle" className="lbl acc md-hop" style={fade(go, 1.1)}>98</text>
        <g style={fade(go, 2)}><rect x="222" y="11" width="52" height="32" rx="16" className="fc-good" /><text x="248" y="34" textAnchor="middle" className="lbl fc-on md-hop">99</text></g>
      </svg>
      <Total go={go} d={2.6} left="gana" right="11/14" />
    </Frame>
  );
}

/** Las dos en 126 avos. */
function ComparaWhy() {
  const { go, replay, n } = useReplay(300);
  const row = (a: string, b: string, p: string, times: string, d: number, win: boolean) => (
    <div className={`md-same${win ? " win" : ""}`} style={rise(go, d)}>
      <Fr a={a} b={b} /><em>× {times}</em><span className="muted">=</span><Fr a={p} b="126" cls={win ? "good" : ""} />
    </div>
  );
  return (
    <Frame gap={12} {...{ go, n, replay }}>
      {row("7", "9", "98", "14", 0.1, false)}
      {row("11", "14", "99", "9", 1, true)}
      <Note go={go} d={2}>Abajo es igual: decide <span style={GOOD}>99</span> contra 98</Note>
    </Frame>
  );
}

function ComparaRule() {
  const { go, replay, n } = useReplay(200);
  const card = (t: string, a: string, b: string, mul: string, res: string, d: number, win: boolean) => (
    <div className={win ? "win" : ""} style={rise(go, d)}><small>{t}</small><Fr a={a} b={b} /><span>{mul}</span><b style={win ? GOOD : undefined}>{res}</b></div>
  );
  return (
    <Frame gap={14} {...{ go, n, replay }}>
      <div className="fc-cards md-duel">
        {card("3 ventas de 8", "3", "8", "3 × 13", "39", 0.1, false)}
        {card("5 ventas de 13", "5", "13", "5 × 8", "40", 0.9, true)}
      </div>
      <Note go={go} d={1.8}>Cada producto, debajo de su numerador</Note>
    </Frame>
  );
}

// ---------------------------------------------------------------- redondear parejo

function SentidoHook() {
  const { go, replay, n } = useReplay(250);
  const card = (t: string, mul: string, res: string, off: string, tone: CSSProperties, d: number) => (
    <div style={rise(go, d)}><small>{t}</small><span>{mul}</span><b style={tone}>{res}</b><span style={tone}>{off}</span></div>
  );
  return (
    <Frame title="65 × 46" gap={14} {...{ go, n, replay }}>
      <div className="fc-cards">
        {card("suben los dos", "70 × 50", "3.500", "+17%", BAD, 0.3)}
        {card("uno baja, otro sube", "60 × 50", "3.000", "+0,3%", GOOD, 1.2)}
      </div>
      <Note go={go} d={2.1}>el resultado real es <b>2.990</b></Note>
    </Frame>
  );
}

/** El rectángulo de 65 × 46 (2,7 px por unidad) pierde una franja al lado y gana otra abajo. */
function SentidoWhy() {
  const { go, replay, n } = useReplay(300);
  const u = 2.7, X = 34, Y = 22, w = 60 * u, h = 46 * u;
  return (
    <Frame gap={4} {...{ go, n, replay }}>
      <svg className="nline" viewBox="0 0 340 190" role="img" aria-label="65 por 46 pierde una franja de 230 y gana una de 240">
        <rect x={X} y={Y} width={w} height={h} rx="4" className="fc-base" style={fade(go, 0)} />
        <rect x={X + w + 2} y={Y} width={5 * u} height={h} rx="3" className="md-lost" style={fade(go, 0.7)} />
        <rect x={X} y={Y + h + 2} width={w} height={4 * u} rx="3" className="fc-good" style={growX(go, X, 1.6)} />
        <text x={X + w / 2} y={Y - 7} textAnchor="middle" className="lbl strong" style={fade(go, 0.2)}>60</text>
        <text x={X + w + 9} y={Y - 7} textAnchor="middle" className="lbl bad" style={fade(go, 0.8)}>5</text>
        <text x={X - 8} y={Y + h / 2 + 6} textAnchor="end" className="lbl strong" style={fade(go, 0.2)}>46</text>
        <text x={X - 8} y={Y + h + 13} textAnchor="end" className="lbl good" style={fade(go, 1.7)}>4</text>
        <g style={fade(go, 1)}><text x="226" y="74" className="lbl big bad">−230</text><text x="226" y="93" className="lbl es-t">5 × 46</text></g>
        <g style={fade(go, 2)}><text x="226" y="150" className="lbl big good">+240</text><text x="226" y="169" className="lbl es-t">60 × 4</text></g>
      </svg>
      <Total go={go} d={2.7} left="2.990 − 230 + 240" right="3.000" />
    </Frame>
  );
}

function SentidoRule() {
  const { go, replay, n } = useReplay(200);
  return (
    <Frame {...{ go, n, replay }}>
      <Minis go={go} items={[
        { t: "2.450 + 3.480", mid: <><span style={BAD}>2.000</span> + <span style={GOOD}>4.000</span>: uno baja y otro sube</>, end: <><span className="muted">≈</span> <span style={GOOD}>6.000</span></> },
        { t: "868 ÷ 84", mid: <><span style={GOOD}>900</span> ÷ <span style={GOOD}>90</span>: los dos suben</>, end: <><span className="muted">≈</span> <span style={GOOD}>10</span></> },
      ]} />
    </Frame>
  );
}

// ---------------------------------------------------------------- tamaño de un mercado

/** Cuatro datos que se juntan de a dos: quiénes compran y cuánto gasta cada uno. */
function FermiHook() {
  const { go, replay, n } = useReplay(250);
  const box = (label: string, v: ReactNode, d: number) => <span style={rise(go, d)}><small>{label}</small><b>{v}</b></span>;
  return (
    <Frame gap={10} {...{ go, n, replay }}>
      <div className="md-tree" role="img" aria-label="19 millones por 20% son casi 4 millones; 12 veces 5 mil son 60 mil; 240 mil millones">
        <div>{box("personas", "19 M", 0.1)}{box("compra", "20%", 0.3)}<em className="acc" style={rise(go, 1.4)}><small>quiénes</small>≈ 4 millones</em></div>
        <div>{box("veces", "12", 0.6)}{box("precio", "5 mil", 0.8)}<em className="sky" style={rise(go, 2)}><small>cada uno, al año</small>60 mil</em></div>
      </div>
      <Total go={go} d={2.7} left="4 × 60" right="240" />
      <Note go={go} d={3}>mil millones al año</Note>
    </Frame>
  );
}

/** El mismo mercado con 15%, 20% y 25%: el dato mueve mucho más que el redondeo. */
function FermiWhy() {
  const { go, replay, n } = useReplay(300);
  const rows: [string, number, string][] = [["15%", 171, "gray"], ["20%", 228, "good"], ["25%", 285, "gray"]];
  return (
    <Frame title="si el % que compra es" gap={14} {...{ go, n, replay }}>
      <div className="md-sens" role="img" aria-label="Con 15% son 171 mil millones, con 20% 228 y con 25% 285">
        {rows.map(([p, v, tone], k) => [
          <b key={`${p}a`} style={rise(go, 0.2 + k * 0.5)}>{p}</b>,
          <div key={`${p}b`}><i className={tone} style={{ width: go ? `${(v / 285) * 100}%` : 0, transition: `width .8s var(--ease) ${0.3 + k * 0.5}s` }}><b style={fade(go, 0.7 + k * 0.5)}>{v}</b></i></div>,
        ])}
      </div>
      <Note go={go} d={2}>Redondear 228 a 240 es un 5%.<br />Cambiar el dato, <span style={BAD}>un 25%</span>.</Note>
    </Frame>
  );
}

function FermiRule() {
  const { go, replay, n } = useReplay(200);
  return (
    <Frame {...{ go, n, replay }}>
      <Minis go={go} items={[
        { t: "8 millones, 40%, $120.000", mid: <>3,2 ≈ <span style={ACC}>3 millones</span> de personas</>, end: <>3 × 120 <Eq /> <span style={GOOD}>360</span></> },
        { t: "5 millones, 25%, 24 × $3.000", mid: <>1,25 ≈ <span style={ACC}>1,3</span> · 72 ≈ <span style={ACC}>70 mil</span></>, end: <>1,3 × 70 <Eq /> <span style={GOOD}>91</span></> },
      ]} />
      <Note go={go} d={3.4}>las dos, en mil millones</Note>
    </Frame>
  );
}

export const DIARIAS_VISUALS: Record<string, () => ReactElement> = {
  "arriba-hook": ArribaHook, "arriba-why": ArribaWhy, "arriba-rule": ArribaRule,
  "pctpct-hook": PctpctHook, "pctpct-why": PctpctWhy, "pctpct-rule": PctpctRule,
  "pb-hook": PbHook, "pb-why": PbWhy, "pb-rule": PbRule,
  "percap-hook": PercapHook, "percap-why": PercapWhy, "percap-rule": PercapRule,
  "velmed-hook": VelmedHook, "velmed-why": VelmedWhy, "velmed-rule": VelmedRule,
  "compara-hook": ComparaHook, "compara-why": ComparaWhy, "compara-rule": ComparaRule,
  "sentido-hook": SentidoHook, "sentido-why": SentidoWhy, "sentido-rule": SentidoRule,
  "fermi-hook": FermiHook, "fermi-why": FermiWhy, "fermi-rule": FermiRule,
};
