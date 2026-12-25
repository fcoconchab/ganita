// Visuales animados de anclas y crecimiento (hito C·5).
// Todas las cuentas que aparecen acá están verificadas en tests/anclas.test.ts.
import type { ReactElement } from "react";
import { fmt } from "../../core/facts";
import { LADDER, inLadder, pairs, trios, unit } from "../../core/anclas";
import { ACC, GOOD, fade, rise, useReplay } from "./kit";
import { grow } from "./visualsChile";
import { Note } from "./visualsCortas";
import { Frame, Minis, Total, draw, useLater } from "./visualsCuentas";

/** 2 elevado a `e`: exponente de verdad, porque los superíndices sueltos de la tipografía salen de distinto tamaño. */
const Pow = ({ e }: { e: number }) => <>2<sup className="an-sup">{e}</sup></>;
const Eq = () => <span className="muted">=</span>;
/** Crece desde su base hacia arriba. */
const up = (go: boolean, d: number) => ({ transformBox: "fill-box", transformOrigin: "50% 100%", transform: go ? "none" : "scaleY(0)", transition: `transform .6s var(--ease) ${d}s` }) as const;

// ---------------------------------------------------------------- por 12 y por 75

/** 24 en cuatro cuartos de 6; uno se va. */
function AnclaHook() {
  const { go, replay, n } = useReplay(250);
  const off = useLater(go, n, 1500);
  return (
    <Frame title="24 en cuatro cuartos" gap={14} {...{ go, n, replay }}>
      <div className="an-quarters" role="img" aria-label="24 son cuatro cuartos de 6; quitas uno y quedan 18">
        {[0, 1, 2, 3].map((k) => (
          <div key={k} className={off && k === 3 ? "off" : ""} style={rise(go, 0.15 + k * 0.15)}>
            <span>{Array.from({ length: 6 }, (_, i) => <i key={i} />)}</span>
            <b>6</b>
          </div>
        ))}
      </div>
      <Note go={off} d={0.2}>24 − 6 = <span style={ACC}>18</span></Note>
      <Total go={off} d={0.9} left="18 × 100" right="1.800" />
    </Frame>
  );
}

/** 24 filas de 100; la última columna de 25 se va. */
function AnclaWhy() {
  const { go, replay, n } = useReplay(300);
  const off = useLater(go, n, 1500);
  const W = 260, H = 104, q = W / 4;
  return (
    <Frame gap={4} {...{ go, n, replay }}>
      <svg className="area wide" viewBox="-34 -26 304 162" role="img" aria-label="24 por 100 es 2.400; sin el último cuarto, 600, quedan 1.800">
        <text x={W / 2} y="-9" textAnchor="middle" className="lbl" style={fade(go, 0.2)}>100</text>
        <text x="-9" y={H / 2 + 6} textAnchor="end" className="lbl" style={fade(go, 0.2)}>24</text>
        {[0, 1, 2, 3].map((k) => (
          <g key={k}>
            <rect x={k * q} y="0" width={q} height={H} className={k < 3 ? "strip" : off ? "gone" : "strip"} style={fade(go, 0.1 + k * 0.15)} />
            <text x={k * q + q / 2} y={H + 21} textAnchor="middle" className={`lbl ${k === 3 && off ? "bad" : ""}`} style={fade(go, 0.5 + k * 0.15)}>25</text>
          </g>
        ))}
        <text x={q * 1.5} y={H / 2 + 8} textAnchor="middle" className="lbl big" style={fade(off, 0.6)}>1.800</text>
        <text x={q * 3.5} y={H / 2 + 6} textAnchor="middle" className="lbl bad" style={fade(off, 0.2)}>600</text>
      </svg>
      <Total go={off} d={1.1} left="2.400 − 600" right="1.800" />
    </Frame>
  );
}

function AnclaRule() {
  const { go, replay, n } = useReplay(200);
  return (
    <Frame {...{ go, n, replay }}>
      <Minis go={go} items={[
        { t: "35 × 12", mid: <>× 10 y × 2</>, end: <>350 + 70 <Eq /> <span style={GOOD}>420</span></> },
        { t: "$45.000 al mes", mid: <>450.000 + 90.000</>, end: <>un año <Eq /> <span style={GOOD}>$540.000</span></> },
      ]} />
    </Frame>
  );
}

// ---------------------------------------------------------------- recíprocos

/** Cada barra es la mitad de la anterior: 1/2, 1/4, 1/8 y 1/16. */
function RecipHook() {
  const { go, replay, n } = useReplay(250);
  return (
    <Frame title="cada una, la mitad de la anterior" gap={12} {...{ go, n, replay }}>
      <div className="an-bars" role="img" aria-label="1/2 es 50%, 1/4 es 25%, 1/8 es 12,5% y 1/16 es 6,25%">
        {[2, 4, 8, 16].map((d, k) => (
          <div key={d} className={k === 3 ? "on" : ""}>
            <b style={rise(go, 0.1 + k * 0.6)}>1/{d}</b>
            <span><i style={grow(go, 1 / d, 0.2 + k * 0.6)} /></span>
            <em style={rise(go, 0.4 + k * 0.6)}>{fmt(100 / d)}%</em>
          </div>
        ))}
      </div>
      <Total go={go} d={2.9} left="5 × 6,25" right="31,25" />
    </Frame>
  );
}

/** 17 pedazos de 6 llegan a 102: el largo real es 100, así que cada uno cede un 2%. */
function RecipWhy() {
  const { go, replay, n } = useReplay(300);
  const u = 3, w = 6 * u;
  return (
    <Frame gap={8} {...{ go, n, replay }}>
      <svg className="nline" viewBox="0 0 340 122" role="img" aria-label="17 pedazos de 6 suman 102, 2 más que 100">
        {Array.from({ length: 17 }, (_, k) => <rect key={k} x={14 + k * w + 0.8} y="44" width={w - 1.6} height="34" rx="4" className="an-tile" style={fade(go, 0.1 + k * 0.05)} />)}
        <rect x={14 + 100 * u} y="40" width={2 * u} height="42" className="an-over" style={fade(go, 1.5)} />
        <path d={`M ${14 + 100 * u} 34 V 90`} className="an-goal" style={fade(go, 1.2)} />
        <text x={14 + 100 * u} y="26" textAnchor="middle" className="lbl strong" style={fade(go, 1.2)}>100</text>
        <text x="150" y="26" textAnchor="middle" className="lbl" style={fade(go, 0.9)}>17 pedazos de 6</text>
        <text x="326" y="110" textAnchor="end" className="lbl bad" style={fade(go, 1.6)}>102: sobran 2</text>
      </svg>
      <Note go={go} d={2.1}>el 6 se achica un 2%: 6 × 2% = <span style={ACC}>0,12</span></Note>
      <Total go={go} d={2.7} left="6 − 0,12" right="5,88" />
    </Frame>
  );
}

function RecipRule() {
  const { go, replay, n } = useReplay(200);
  return (
    <Frame gap={12} {...{ go, n, replay }}>
      <div className="an-pairs" role="img" aria-label="Las cuatro mitades: 1/12, 1/14, 1/16 y 1/18">
        {[6, 7, 8, 9].map((d, k) => (
          <div key={d} style={rise(go, 0.1 + k * 0.45)}>
            <span><small>1/{d}</small>{fmt(unit(d))}</span>
            <i>÷ 2</i>
            <b><small>1/{2 * d}</small>{fmt(unit(2 * d))}</b>
          </div>
        ))}
      </div>
      <Note go={go} d={2.1}>1/15: <span style={ACC}>20 ÷ 3</span> ≈ 6,67</Note>
    </Frame>
  );
}

// ---------------------------------------------------------------- potencias de 2

/** 13 dobles: los 10 primeros valen 1.024 y los 3 que siguen, 8. */
function Pot2Hook() {
  const { go, replay, n } = useReplay(250);
  const x = (k: number) => 20 + k * 25;
  return (
    <Frame title="13 dobles seguidos" gap={8} {...{ go, n, replay }}>
      <svg className="nline" viewBox="0 0 340 118" role="img" aria-label="Diez dobles son 1.024 y tres más son por 8">
        {Array.from({ length: 13 }, (_, k) => (
          <g key={k} style={fade(go, 0.1 + k * 0.08)}>
            <circle cx={x(k)} cy="24" r="10.5" className={k < 10 ? "an-dot acc" : "an-dot sky"} />
            <text x={x(k)} y="28.5" textAnchor="middle" className="an-x2">×2</text>
          </g>
        ))}
        <path d={`M ${x(0) - 9} 42 v 8 H ${x(9) + 9} v -8`} className="jump acc" style={draw(go, 260, 1.4, 0.5)} />
        <path d={`M ${x(10) - 9} 42 v 8 H ${x(12) + 9} v -8`} className="jump md-sky" style={draw(go, 90, 1.7, 0.5)} />
        <text x={(x(0) + x(9)) / 2} y="92" textAnchor="middle" className="fm-big acc" style={fade(go, 1.9)}>1.024</text>
        <text x={x(11)} y="92" textAnchor="middle" className="fm-big sky" style={fade(go, 2.2)}>8</text>
      </svg>
      <Note go={go} d={2.6}>8 × 1.000 y 8 × 24: 8.000 + 192</Note>
      <Total go={go} d={3.1} left="1.024 × 8" right="8.192" />
    </Frame>
  );
}

/** Un punto se dobla 3 veces hacia el lado (8) y 2 hacia abajo (4 filas): 32. */
function Pot2Why() {
  const { go, replay, n } = useReplay(300);
  const step = (c: number, r: number) => (r === 0 ? Math.ceil(Math.log2(c + 1)) : 3 + Math.ceil(Math.log2(r + 1)));
  return (
    <Frame gap={6} {...{ go, n, replay }}>
      <svg className="nline" viewBox="0 0 340 176" role="img" aria-label="3 dobles hacia el lado son 8 y 2 hacia abajo son 4 filas: 32">
        <text x="150" y="18" textAnchor="middle" className="lbl acc" style={fade(go, 1.7)}>3 dobles: 8</text>
        {Array.from({ length: 32 }, (_, i) => {
          const c = i % 8, r = Math.floor(i / 8);
          return <circle key={i} cx={38 + c * 32} cy={44 + r * 34} r="11" className={r ? "an-dot sky" : "an-dot acc"} style={fade(go, 0.1 + step(c, r) * 0.5)} />;
        })}
        <text x="284" y="92" className="lbl an-skyt" style={fade(go, 2.8)}>2 dobles:</text>
        <text x="284" y="112" className="lbl an-skyt" style={fade(go, 2.8)}>× 4</text>
      </svg>
      <Total go={go} d={3.2} left="8 × 4" right="32" />
    </Frame>
  );
}

function Pot2Rule() {
  const { go, replay, n } = useReplay(200);
  return (
    <Frame gap={14} {...{ go, n, replay }}>
      <div className="an-cells" role="img" aria-label="5 dobles 32, 6 dobles 64, 7 dobles 128, 8 dobles 256, 9 dobles 512, 10 dobles 1.024">
        {[5, 6, 7, 8, 9, 10].map((e, k) => {
          const on = [5, 8, 10].includes(e);
          return <span key={e} className={on ? "on" : ""} style={rise(go, on ? 0.1 + k * 0.08 : 1.2 + k * 0.1)}><small><Pow e={e} /></small><b>{fmt(2 ** e)}</b></span>;
        })}
      </div>
      <Note go={go} d={2.2}>7 dobles: <span style={ACC}>32</span> × 4 = 128</Note>
      <Note go={go} d={2.6}>15 clientes se doblan 5 veces</Note>
      <Total go={go} d={3} left="15 × 32" right="480" />
    </Frame>
  );
}

// ---------------------------------------------------------------- 2¹⁰ ≈ 10³

const NAMES: Record<number, string> = { 10: "mil", 20: "un millón", 30: "mil millones", 40: "un billón" };

function DosdiezHook() {
  const { go, replay, n } = useReplay(250);
  return (
    <Frame title="dobles y ceros" gap={12} {...{ go, n, replay }}>
      <div className="an-ladder" role="img" aria-label="10 dobles son casi mil, 20 un millón, 30 mil millones y 40 un billón">
        {LADDER.map((l, k) => (
          <div key={l.at} style={rise(go, 0.1 + k * 0.55)}>
            <b><Pow e={l.at} /></b>
            <span>≈ {NAMES[l.at]}</span>
            <em>{(k + 1) * 3} ceros</em>
          </div>
        ))}
      </div>
      <Note go={go} d={2.5}>10 dobles más, <span style={ACC}>3 ceros</span> más</Note>
    </Frame>
  );
}

/** Lo que el real le saca al número redondo, a escala: 2,4%, 4,9%, 7,4% y 10%. */
function DosdiezWhy() {
  const { go, replay, n } = useReplay(300);
  const floor = 138, H = 9.4;
  return (
    <Frame title="lo que queda afuera" gap={4} {...{ go, n, replay }}>
      <svg className="nline" viewBox="0 0 340 172" role="img" aria-label="El real pasa al redondo en 2,4% a los 10 dobles, 4,9% a los 20, 7,4% a los 30 y 10% a los 40">
        <path d={`M 18 ${floor} H 322`} className="axis" />
        {LADDER.map((l, k) => {
          const e = Math.round((inLadderExact(l.at) - 1) * 1000) / 10, x = 28 + k * 76;
          return (
            <g key={l.at}>
              <rect x={x} y={floor - e * H} width="56" height={e * H} rx="6" className="an-tile" style={up(go, 0.2 + k * 0.4)} />
              <text x={x + 28} y={floor - e * H - 9} textAnchor="middle" className="lbl strong" style={fade(go, 0.6 + k * 0.4)}>{fmt(e)}%</text>
              <text x={x + 28} y={floor + 24} textAnchor="middle" className="lbl" style={fade(go, 0.2 + k * 0.4)}>2<tspan dy="-6" className="an-exp">{l.at}</tspan></text>
            </g>
          );
        })}
      </svg>
      <Note go={go} d={2.2}>40 dobles, el real: <span style={ACC}>{fmt(inLadder(40))}</span> billones</Note>
    </Frame>
  );
}
const inLadderExact = (at: number) => 2 ** at / 10 ** ((at / 10) * 3);

function DosdiezRule() {
  const { go, replay, n } = useReplay(200);
  return (
    <Frame {...{ go, n, replay }}>
      <Minis go={go} items={[
        { t: "35 dobles", mid: <>30 son mil millones, 5 son <span style={ACC}>× 32</span></>, end: <>≈ <span style={GOOD}>32 mil millones</span></> },
        { t: "de 500 a 2 millones", mid: <>× 4.000: × 4 son <span style={ACC}>2</span>, × 1.000 son <span style={ACC}>10</span></>, end: <span style={GOOD}>12 dobles</span> },
      ]} />
    </Frame>
  );
}

// ---------------------------------------------------------------- interpolar

/** Los dos datos, la recta y el punto a 7 años. Escala: 42 px por año, 130 px por punto. */
function InterpHook() {
  const { go, replay, n } = useReplay(250);
  const X = (a: number) => 60 + (a - 5) * 46, Y = (t: number) => 128 - (t - 4.6) * 140;
  return (
    <Frame gap={6} {...{ go, n, replay }}>
      <svg className="nline" viewBox="0 0 340 172" role="img" aria-label="Entre 5 años con 4,6% y 10 años con 5,2%, a 7 años la recta da 4,84%">
        <path d="M 30 146 H 320" className="axis" />
        {[5, 7, 10].map((a) => <text key={a} x={X(a)} y="166" textAnchor="middle" className={`lbl ${a === 7 ? "acc" : ""}`} style={fade(go, a === 7 ? 1.3 : 0.1)}>{a} años</text>)}
        <path d={`M ${X(5)} ${Y(4.6)} L ${X(10)} ${Y(5.2)}`} className="jump" style={draw(go, 250, 0.5, 0.7)} />
        <circle cx={X(5)} cy={Y(4.6)} r="7" className="dot" style={fade(go, 0.1)} />
        <circle cx={X(10)} cy={Y(5.2)} r="7" className="dot" style={fade(go, 0.1)} />
        <text x={X(5) - 10} y={Y(4.6) - 14} textAnchor="middle" className="lbl strong" style={fade(go, 0.1)}>4,6%</text>
        <text x={X(10)} y={Y(5.2) - 14} textAnchor="middle" className="lbl strong" style={fade(go, 0.1)}>5,2%</text>
        <path d={`M ${X(7)} 146 V ${Y(4.84)}`} className="jump acc" style={draw(go, 60, 1.4, 0.4)} />
        <circle cx={X(7)} cy={Y(4.84)} r="8" className="acc-dot" style={fade(go, 1.8)} />
        <text x={X(7) - 6} y={Y(4.84) - 16} textAnchor="middle" className="fm-big acc an-mid" style={fade(go, 2)}>4,84%</text>
      </svg>
      <Note go={go} d={2.4}>2 de 5 años: 0,6 × 2 ÷ 5 = <span style={ACC}>0,24</span></Note>
      <Total go={go} d={2.9} left="4,6 + 0,24" right="4,84" />
    </Frame>
  );
}

/** Cinco escalones iguales de 0,12; dos de ellos son 0,24. */
function InterpWhy() {
  const { go, replay, n } = useReplay(300);
  const w = 48, h = 22, x0 = 36, floor = 140;
  return (
    <Frame title="cada año, un escalón" gap={4} {...{ go, n, replay }}>
      <svg className="nline" viewBox="0 0 340 172" role="img" aria-label="Cinco escalones iguales de 0,12: dos suben 0,24 y los cinco 0,6">
        {[1, 2, 3, 4, 5].map((k) => (
          <g key={k}>
            <rect x={x0 + (k - 1) * w} y={floor - k * h} width={w - 3} height={k * h} rx="5" className={k <= 2 ? "an-tile" : "an-tile dim"} style={up(go, 0.1 + k * 0.25)} />
            <text x={x0 + (k - 1) * w + w / 2 - 1.5} y={floor + 21} textAnchor="middle" className={`lbl ${k === 2 ? "acc" : ""}`} style={fade(go, 0.1 + k * 0.25)}>{5 + k}</text>
          </g>
        ))}
        <text x={x0 + 1.5 * w - 1} y={floor - 2 * h - 11} textAnchor="middle" className="lbl acc" style={fade(go, 1.8)}>+0,24</text>
        <text x={x0 + 4.5 * w - 1} y={floor - 5 * h - 9} textAnchor="middle" className="lbl strong" style={fade(go, 1.5)}>+0,6</text>
      </svg>
      <Total go={go} d={2.3} left="0,6 ÷ 5 × 2" right="0,24" />
    </Frame>
  );
}

function InterpRule() {
  const { go, replay, n } = useReplay(200);
  return (
    <Frame {...{ go, n, replay }}>
      <Minis go={go} items={[
        { t: "2 años 5%, 10 años 4,2%: ¿8?", mid: <>3/4 del camino: 0,8 × 3/4 = <span style={ACC}>0,6</span></>, end: <>5 − 0,6 <Eq /> <span style={GOOD}>4,4</span></> },
        { t: "√30, entre 5 y 6", mid: <>de 25 a 36 hay 11, y 30 va en <span style={ACC}>5</span></>, end: <>5 + 5/11 ≈ <span style={GOOD}>5,45</span></> },
      ]} />
    </Frame>
  );
}

// ---------------------------------------------------------------- crecimiento compuesto

function BinomHook() {
  const { go, replay, n } = useReplay(250);
  const rows = [
    { k: "los años", v: "10 × 5", r: 50, c: "" },
    { k: "las parejas", v: "45 × 0,25", r: 11.25, c: "sky" },
    { k: "los tríos", v: "120 × 0,0125", r: 1.5, c: "good" },
  ];
  return (
    <Frame title="5% por 10 años" gap={12} {...{ go, n, replay }}>
      <div className="an-terms" role="img" aria-label="Los años dan 50, las parejas 11,25 y los tríos 1,5">
        {rows.map((r, k) => (
          <div key={r.k} style={rise(go, 0.1 + k * 0.7)}>
            <small>{r.k}</small><em>{r.v}</em><b>{fmt(r.r)}</b>
            <span><i className={r.c} style={grow(go, r.r / 62.75, 0.3 + k * 0.7)} /></span>
          </div>
        ))}
      </div>
      <Total go={go} d={2.5} left="50 + 11,25 + 1,5" right="62,75%" />
    </Frame>
  );
}

/** Cinco años en ronda y las 10 parejas que los unen. */
function BinomWhy() {
  const { go, replay, n } = useReplay(300);
  const P = [0, 1, 2, 3, 4].map((k) => { const a = -Math.PI / 2 + (k * 2 * Math.PI) / 5; return [104 + 78 * Math.cos(a), 100 + 78 * Math.sin(a)]; });
  const E = [0, 1, 2, 3, 4].flatMap((i) => [0, 1, 2, 3, 4].filter((j) => j > i).map((j) => [i, j]));
  return (
    <Frame gap={4} {...{ go, n, replay }}>
      <svg className="nline" viewBox="0 0 340 196" role="img" aria-label="Cinco años unidos de a dos: 10 parejas de 0,25">
        {E.map(([i, j], k) => <path key={k} d={`M ${P[i][0]} ${P[i][1]} L ${P[j][0]} ${P[j][1]}`} className="jump md-sky" style={draw(go, 150, 0.7 + k * 0.14, 0.35)} />)}
        {P.map(([x, y], k) => (
          <g key={k} style={fade(go, 0.1 + k * 0.1)}>
            <circle cx={x} cy={y} r="19" className="an-year" />
            <text x={x} y={y + 6} textAnchor="middle" className="lbl strong">5%</text>
          </g>
        ))}
        <text x="214" y="58" className="lbl" style={fade(go, 0.5)}>5 años</text>
        <text x="214" y="84" className="fm-big an-mid" style={fade(go, 0.5)}>25</text>
        <text x="214" y="126" className="lbl an-skyt" style={fade(go, 2.2)}>10 parejas</text>
        <text x="214" y="152" className="fm-big sky an-mid" style={fade(go, 2.2)}>2,5</text>
      </svg>
      <Total go={go} d={2.8} left="25 + 2,5" right="27,5%" />
    </Frame>
  );
}

function BinomRule() {
  const { go, replay, n } = useReplay(200);
  return (
    <Frame gap={12} {...{ go, n, replay }}>
      <div className="an-table" role="img" aria-label="Parejas y tríos para 4, 5, 6, 8 y 10 años">
        <small>años</small><small>parejas</small><small>tríos</small>
        {[4, 5, 6, 8, 10].flatMap((y, k) => [
          <b key={`${y}a`} style={rise(go, 0.1 + k * 0.3)}>{y}</b>,
          <span key={`${y}p`} className="sky" style={rise(go, 0.2 + k * 0.3)}>{pairs(y)}</span>,
          <span key={`${y}t`} className="good" style={rise(go, 0.3 + k * 0.3)}>{trios(y)}</span>,
        ])}
      </div>
      <Note go={go} d={2}>10 × 9 ÷ 2 = <span style={ACC}>45</span> y 45 × 8 ÷ 3 = <span style={ACC}>120</span></Note>
    </Frame>
  );
}

// ---------------------------------------------------------------- UF a dólares

/** De UF a dólares: por arriba, dos conversiones; por abajo, una. */
function UfusdHook() {
  const { go, replay, n } = useReplay(250);
  return (
    <Frame gap={6} {...{ go, n, replay }}>
      <svg className="nline" viewBox="0 0 340 158" role="img" aria-label="35 UF a dólares: por pesos son dos pasos, con 40,6 es uno">
        <path d="M 62 78 Q 74 26 118 26" className="jump" style={{ ...draw(go, 90, 0.4, 0.5) }} />
        <path d="M 222 26 Q 262 26 276 72" className="jump" style={{ ...draw(go, 90, 0.9, 0.5) }} />
        <text x="170" y="32" textAnchor="middle" className="lbl" style={fade(go, 0.7)}>$1.454.531</text>
        <text x="52" y="110" textAnchor="middle" className="fm-big an-mid" style={fade(go, 0)}>35 UF</text>
        <text x="284" y="110" textAnchor="middle" className="fm-big an-mid good" style={fade(go, 2.2)}>US$ 1.421</text>
        <path d="M 98 102 H 208" className="jump acc an-thick" style={draw(go, 112, 1.6, 0.6)} />
        <path d="M 199 94 L 210 102 L 199 110" className="jump acc an-thick" style={fade(go, 2.1)} />
        <text x="152" y="134" textAnchor="middle" className="fm-big acc an-mid" style={fade(go, 1.8)}>× 40,6</text>
      </svg>
      <Note go={go} d={2.5}>35 × 40 = 1.400 y 35 × 0,6 = <span style={ACC}>21</span></Note>
      <Total go={go} d={3} left="1.400 + 21" right="1.421" />
    </Frame>
  );
}

/** Una UF, sacada de a un dólar: 40 enteros y 0,6. */
function UfusdWhy() {
  const { go, replay, n } = useReplay(300);
  return (
    <Frame title="una UF, en dólares" gap={10} {...{ go, n, replay }}>
      <div className="an-tiles" role="img" aria-label="En una UF caben 40 dólares y 0,6 de otro">
        {Array.from({ length: 41 }, (_, k) => <i key={k} className={k === 40 ? "part" : ""} style={fade(go, 0.1 + k * 0.04)}>{k === 40 ? "" : "$"}</i>)}
      </div>
      <Note go={go} d={2}>40 enteros y <span style={ACC}>0,6</span> de otro</Note>
      <div className="ct-total" style={rise(go, 2.5)}><span>41.558 ÷ 1.024</span><span className="muted">≈</span><b style={GOOD}>40,6</b></div>
    </Frame>
  );
}

function UfusdRule() {
  const { go, replay, n } = useReplay(200);
  return (
    <Frame {...{ go, n, replay }}>
      <Minis go={go} items={[
        { t: "US$ 2.000", mid: <>40 UF son 1.624, sobran <span style={ACC}>376</span></>, end: <>40 + 9,3 <Eq /> <span style={GOOD}>49,3 UF</span></> },
        { t: "Un depto de 3.500 UF", mid: <>140.000 + <span style={ACC}>2.100</span></>, end: <>≈ <span style={GOOD}>US$ 142.100</span></> },
      ]} />
    </Frame>
  );
}

export const ANCLAS_VISUALS: Record<string, () => ReactElement> = {
  "ancla-hook": AnclaHook, "ancla-why": AnclaWhy, "ancla-rule": AnclaRule,
  "recip-hook": RecipHook, "recip-why": RecipWhy, "recip-rule": RecipRule,
  "pot2-hook": Pot2Hook, "pot2-why": Pot2Why, "pot2-rule": Pot2Rule,
  "dosdiez-hook": DosdiezHook, "dosdiez-why": DosdiezWhy, "dosdiez-rule": DosdiezRule,
  "interp-hook": InterpHook, "interp-why": InterpWhy, "interp-rule": InterpRule,
  "binom-hook": BinomHook, "binom-why": BinomWhy, "binom-rule": BinomRule,
  "ufusd-hook": UfusdHook, "ufusd-why": UfusdWhy, "ufusd-rule": UfusdRule,
};
