// Visuales animados de los números con forma (hito C·4).
// Todas las cuentas que aparecen acá están verificadas en tests/forma.test.ts.
import type { ReactElement, ReactNode } from "react";
import { fmt } from "../../core/facts";
import { SORTED, WHEEL } from "../../core/forma";
import { ACC, GOOD, fade, rise, useReplay } from "./kit";
import { Note, SKY } from "./visualsCortas";
import { Frame, Minis, Total, draw, useLater } from "./visualsCuentas";

const Eq = () => <span className="muted">=</span>;
const Bar = () => <span className="muted"> | </span>;

// ---------------------------------------------------------------- factorizar

/** 21 se abre en 7 y 3; el 43 pasa primero por uno y después por el otro. */
function FactoresHook() {
  const { go, replay, n } = useReplay(250);
  return (
    <Frame gap={8} {...{ go, n, replay }}>
      <svg className="nline" viewBox="0 0 340 186" role="img" aria-label="43 por 21: 21 es 7 por 3; 43 por 7 es 301 y 301 por 3 es 903">
        <text x="112" y="36" textAnchor="middle" className="fm-big" style={fade(go, 0)}>43</text>
        <text x="164" y="36" textAnchor="middle" className="fm-big dim" style={fade(go, 0)}>×</text>
        <text x="216" y="36" textAnchor="middle" className="fm-big" style={fade(go, 0)}>21</text>
        <path d="M 210 46 L 176 74" className="jump acc" style={draw(go, 50, 0.6, 0.4)} />
        <path d="M 222 46 L 256 74" className="jump md-sky" style={draw(go, 50, 0.6, 0.4)} />
        <text x="168" y="102" textAnchor="middle" className="fm-big acc" style={fade(go, 0.9)}>7</text>
        <text x="264" y="102" textAnchor="middle" className="fm-big sky" style={fade(go, 0.9)}>3</text>
        <path d="M 112 48 Q 112 118 112 134" className="jump" style={draw(go, 90, 1.3, 0.5)} />
        <path d="M 162 112 Q 156 130 142 144" className="jump acc" style={draw(go, 50, 1.3, 0.5)} />
        <text x="104" y="172" textAnchor="middle" className="fm-big" style={fade(go, 1.8)}>301</text>
        <path d="M 262 112 Q 260 132 248 148" className="jump md-sky" style={draw(go, 70, 2.3, 0.5)} />
        <path d="M 142 160 L 200 160" className="jump" style={draw(go, 62, 2.3, 0.5)} />
        <text x="240" y="180" textAnchor="middle" className="fm-big good" style={fade(go, 2.8)}>903</text>
      </svg>
    </Frame>
  );
}

/** 21 filas de 43 (6 px por columna, 6 por fila) en tres pisos de 7 filas. */
function FactoresWhy() {
  const { go, replay, n } = useReplay(300);
  const open = useLater(go, n, 1100);
  const u = 5, W = 43 * u, H = 7 * u;
  return (
    <Frame gap={6} {...{ go, n, replay }}>
      <svg className="area" viewBox="-30 -26 290 160" role="img" aria-label="21 filas de 43 son tres pisos de 7 filas: 301 cada uno">
        <text x={W / 2} y="-9" textAnchor="middle" className="lbl" style={fade(go, 0.2)}>43</text>
        {[0, 1, 2].map((k) => (
          <g key={k} style={{ transform: `translateY(${open ? k * 9 : 0}px)`, transition: "transform .7s var(--ease)" }}>
            <rect x="0" y={k * H} width={W} height={H} className="strip" style={fade(go, 0.1)} />
            <text x="-9" y={k * H + H / 2 + 6} textAnchor="end" className="lbl acc" style={fade(open, 0.3)}>7</text>
            <text x={W / 2} y={k * H + H / 2 + 7} textAnchor="middle" className="lbl strong" style={fade(open, 0.5 + k * 0.35)}>301</text>
          </g>
        ))}
        <text x="-9" y={(3 * H) / 2 + 6} textAnchor="end" className="lbl" style={fade(go && !open, 0.2)}>21</text>
        <g style={fade(open, 1.6)}>
          <path d={`M ${W + 8} 0 q 9 0 9 9 v ${3 * H} q 0 9 -9 9`} className="fm-brace" />
          <text x={W + 25} y={(3 * H) / 2 + 15} className="lbl good">× 3</text>
        </g>
      </svg>
      <Total go={open} d={1.9} left="301 × 3" right="903" />
    </Frame>
  );
}

function FactoresRule() {
  const { go, replay, n } = useReplay(200);
  return (
    <Frame {...{ go, n, replay }}>
      <Minis go={go} items={[
        { t: "37 × 24", mid: <>24 = 6 × 4 · 37 × 6 = <span style={ACC}>222</span></>, end: <>222 × 4 <Eq /> <span style={GOOD}>888</span></> },
        { t: "225 × 28", mid: <>28 = 4 × 7 · 225 × 4 = <span style={ACC}>900</span></>, end: <>900 × 7 <Eq /> <span style={GOOD}>6.300</span></> },
      ]} />
    </Frame>
  );
}

// ---------------------------------------------------------------- lo que comparten base 50 y cuadrados cerca de 100

/**
 * Un cuadrado de z × z a escala (208 px) al que se le quitan una franja de `a` al costado y otra de `b` abajo.
 * La esquina se quitó dos veces y vuelve una.
 */
function AreaMinus({ z, a, b, first, label }: { z: number; a: number; b: number; first: string; label: string }) {
  const { go, replay, n } = useReplay(300);
  const back = useLater(go, n, 2700);
  const S = 208, u = S / z, x = Math.max(a * u, 7), y = Math.max(b * u, 7), mid = (S - x) / 2;
  return (
    <Frame gap={4} {...{ go, n, replay }}>
      <svg className="area" viewBox="-42 -26 316 262" role="img" aria-label={label}>
        <rect x="0" y="0" width={S} height={S} className="sq" style={fade(go, 0)} />
        <text x={S / 2} y="-9" textAnchor="middle" className="lbl" style={fade(go, 0.2)}>{z}</text>
        <text x="-9" y={S / 2 + 6} textAnchor="end" className="lbl" style={fade(go, 0.2)}>{z}</text>
        <rect x={S - x} y="0" width={x} height={S} className="gone" style={fade(go, 0.8)} />
        <text x={S + 9} y={S / 2 + 6} className="lbl bad" style={fade(go, 0.9)}>{a}</text>
        <rect x="0" y={S - y} width={S} height={y} className="gone" style={fade(go, 1.4)} />
        <text x={S / 2} y={S + 21} textAnchor="middle" className="lbl bad" style={fade(go, 1.5)}>{b}</text>
        <rect x="0" y="0" width={S - x} height={S - y} className="outline" style={fade(go, 2)} />
        <text x={mid} y={S / 2 - 8} textAnchor="middle" className="lbl big" style={fade(go, 2)}>{z - a} × {z - b}</text>
        <text x={mid} y={S / 2 + 18} textAnchor="middle" className="lbl" style={fade(go, 2.1)}>{first}</text>
        <rect x={S - x} y={S - y} width={x} height={y} className={back ? "corner" : "gone"} style={fade(go, 0.8)} />
        <circle cx={S - x / 2} cy={S - y / 2} r="15" className="ring" style={fade(back, 0)} />
        <text x={S + 19} y={S + 10} className="lbl good" style={fade(back, 0.2)}>+ {a * b}</text>
      </svg>
      <Total go={back} d={0.5} left={`${fmt(z * (z - a - b))} + ${a * b}`} right={fmt((z - a) * (z - b))} />
    </Frame>
  );
}

/** Izquierda y derecha del resultado, cada una con la cuenta de donde sale, y después juntas. */
function Halves({ title, left, right, total }: { title: string; left: [ReactNode, string]; right: [ReactNode, string]; total: string }) {
  const { go, replay, n } = useReplay(250);
  const shut = useLater(go, n, 2100);
  return (
    <Frame gap={14} {...{ go, n, replay }}>
      <span className="fm-title" style={rise(go, 0)}>{title}</span>
      <div className={`fm-halves${shut ? " shut" : ""}`} role="img" aria-label={`${title} es ${total}`}>
        <div style={rise(go, 0.5)}><small>{left[0]}</small><b>{left[1]}</b></div>
        <div style={rise(go, 1.2)}><small>{right[0]}</small><b>{right[1]}</b></div>
      </div>
      <span className="fm-title good" style={rise(shut, 0.4)}>{total}</span>
    </Frame>
  );
}

// ---------------------------------------------------------------- base 50, 200 o 1.000

/** Los dos números con lo que les falta; la diagonal da la cuenta en cruz. */
function Base50Hook() {
  const { go, replay, n } = useReplay(250);
  return (
    <Frame title="cada uno, lo que le falta para 50" gap={6} {...{ go, n, replay }}>
      <svg className="nline" viewBox="0 0 340 112" role="img" aria-label="48 menos 3 es 45; 2 por 3 es 6">
        <text x="98" y="38" textAnchor="middle" className="fm-big acc" style={fade(go, 0)}>48</text>
        <text x="98" y="96" textAnchor="middle" className="fm-big" style={fade(go, 0)}>47</text>
        <text x="236" y="38" textAnchor="middle" className="fm-big sky" style={fade(go, 0.4)}>−2</text>
        <text x="236" y="96" textAnchor="middle" className="fm-big acc" style={fade(go, 0.4)}>−3</text>
        <path d="M 128 36 L 206 78" className="jump acc" style={draw(go, 92, 1, 0.5)} />
        <path d="M 270 26 Q 292 56 270 88" className="jump md-sky" style={draw(go, 74, 1.9, 0.4)} />
      </svg>
      <div className="fm-two">
        <span style={rise(go, 1.4)}><small>en cruz: 48 − 3</small><b style={ACC}>45</b><em>× 50 = 2.250</em></span>
        <span style={rise(go, 2.2)}><small>al lado</small><b style={SKY}>6</b><em>2 × 3</em></span>
      </div>
      <Total go={go} d={2.9} left="2.250 + 6" right="2.256" />
    </Frame>
  );
}

const Base50Why = () => <AreaMinus z={50} a={2} b={3} first="50 × 45, y algo" label="50 por 50 sin una franja de 2 y otra de 3 es 2.250; la esquina de 6 vuelve: 2.256" />;

function Base50Rule() {
  const { go, replay, n } = useReplay(200);
  return (
    <Frame {...{ go, n, replay }}>
      <Minis go={go} items={[
        { t: "204 × 207", mid: <>204 + 7 = <span style={ACC}>211</span> · 211 × 200 = 42.200</>, end: <>+ 28 <Eq /> <span style={GOOD}>42.228</span></> },
        { t: "996 × 993", mid: <>996 − 7 = <span style={ACC}>989</span> · 4 × 7 = 28</>, end: <>989<Bar /><span style={ACC}>0</span>28 <Eq /> <span style={GOOD}>989.028</span></> },
      ]} />
    </Frame>
  );
}

// ---------------------------------------------------------------- mismas decenas

/** El 8 salta del 68 al 61: quedan 69 × 60. */
function MismaHook() {
  const { go, replay, n } = useReplay(250);
  return (
    <Frame gap={6} {...{ go, n, replay }}>
      <svg className="nline" viewBox="0 0 340 150" role="img" aria-label="El 8 de 68 pasa al 61: 69 por 60">
        <g style={fade(go, 0)}>
          <text x="112" y="64" textAnchor="middle" className="fm-big">61</text>
          <text x="170" y="64" textAnchor="middle" className="fm-big dim">×</text>
          <text x="218" y="64" textAnchor="middle" className="fm-big">6</text>
          <text x="238" y="64" textAnchor="middle" className="fm-big acc">8</text>
        </g>
        <path d="M 238 32 Q 180 -10 122 30" className="jump acc" style={draw(go, 140, 0.7, 0.7)} />
        <path d="M 131 21 L 121 31 L 134 35" className="jump acc" style={fade(go, 1.3)} />
        <path d="M 112 78 V 98 M 228 78 V 98" className="jump" style={fade(go, 1.5)} />
        <text x="112" y="134" textAnchor="middle" className="fm-big" style={fade(go, 1.7)}>6<tspan className="acc">9</tspan></text>
        <text x="170" y="134" textAnchor="middle" className="fm-big dim" style={fade(go, 1.7)}>×</text>
        <text x="228" y="134" textAnchor="middle" className="fm-big" style={fade(go, 1.7)}>60</text>
      </svg>
      <Note go={go} d={2.2}>69 × 60 = 4.140, y 1 × 8 = <span style={ACC}>8</span></Note>
      <Total go={go} d={2.8} left="4.140 + 8" right="4.148" />
    </Frame>
  );
}

/** 61 × 68 a escala (2,6 px por unidad): la franja de 60 × 8 pasa al costado. */
function MismaWhy() {
  const { go, replay, n } = useReplay(300);
  const moved = useLater(go, n, 1700);
  const u = 2.6, F = 60 * u, S = u, T = 8 * u;
  return (
    <Frame gap={4} {...{ go, n, replay }}>
      <svg className="area" viewBox="-40 -26 270 216" role="img" aria-label="61 por 68 es 69 por 60 más 1 por 8">
        <rect x="0" y="0" width={F + S} height={F} className="sq" style={fade(go, 0.1)} />
        <rect x="0" y={F} width={F} height={T} className="strip" style={{
          opacity: go ? 1 : 0, transformBox: "fill-box", transformOrigin: "center",
          transform: moved ? `translate(${F + S + T / 2 - F / 2}px, ${-(F / 2 + T / 2)}px) rotate(-90deg)` : "none",
          transition: "opacity .4s .5s, transform 1.1s var(--ease)",
        }} />
        <rect x={F} y={F} width={S} height={T} className="corner" style={fade(go, 0.8)} />
        <g style={fade(go && !moved, 0.5)}>
          <text x={F / 2} y="-9" textAnchor="middle" className="lbl">61</text>
          <text x="-9" y={F + 16} textAnchor="end" className="lbl acc">8</text>
        </g>
        <text x="-9" y={F / 2 + 6} textAnchor="end" className="lbl" style={fade(go, 0.4)}>60</text>
        <g style={fade(moved, 1)}>
          <text x={(F + S + T) / 2} y="-9" textAnchor="middle" className="lbl acc">69</text>
          <rect x="0" y="0" width={F + S + T} height={F} className="outline" />
          <text x={F / 2} y={F / 2 + 2} textAnchor="middle" className="lbl big">69 × 60</text>
          <text x={F / 2} y={F / 2 + 26} textAnchor="middle" className="lbl">= 4.140</text>
          <text x={F - 8} y={F + 17} textAnchor="end" className="lbl good">1 × 8 = 8</text>
        </g>
      </svg>
      <Total go={moved} d={1.6} left="4.140 + 8" right="4.148" />
    </Frame>
  );
}

function MismaRule() {
  const { go, replay, n } = useReplay(200);
  return (
    <Frame {...{ go, n, replay }}>
      <Minis go={go} items={[
        { t: "17 × 14", mid: <>17 + 4 = <span style={ACC}>21</span> · 7 × 4 = 28</>, end: <>210 + 28 <Eq /> <span style={GOOD}>238</span></> },
        { t: "43 × 47", mid: <>43 + 7 = <span style={ACC}>50</span> · 3 × 7 = 21</>, end: <>2.000 + 21 <Eq /> <span style={GOOD}>2.021</span></> },
      ]} />
    </Frame>
  );
}

// ---------------------------------------------------------------- cuadrados cerca de 50

const Cua50Hook = () => <Halves title="53²" left={["25 + 3", "28"]} right={["3 × 3", "09"]} total="2.809" />;

/** 50 × 50 y crece 3 por lado (4 px por unidad): dos franjas de 50 × 3, que son 3 centenas, y la esquina. */
function Cua50Why() {
  const { go, replay, n } = useReplay(300);
  const S = 184, d = 15;
  return (
    <Frame gap={4} {...{ go, n, replay }}>
      <svg className="area" viewBox="-42 -26 316 250" role="img" aria-label="25 centenas, dos franjas de 150 que son 3 centenas y una esquina de 9: 2.809">
        <rect x="0" y="0" width={S} height={S} className="sq" style={fade(go, 0)} />
        <text x={S / 2} y="-9" textAnchor="middle" className="lbl" style={fade(go, 0.2)}>50</text>
        <text x="-9" y={S / 2 + 6} textAnchor="end" className="lbl" style={fade(go, 0.2)}>50</text>
        <text x={S / 2} y={S / 2 + 2} textAnchor="middle" className="lbl big" style={fade(go, 0.4)}>25</text>
        <text x={S / 2} y={S / 2 + 24} textAnchor="middle" className="lbl" style={fade(go, 0.4)}>centenas</text>
        <rect x={S + 2} y="0" width={d} height={S} className="strip" style={fade(go, 1)} />
        <text x={S + d + 10} y={S / 2 + 6} className="lbl acc" style={fade(go, 1.1)}>150</text>
        <rect x="0" y={S + 2} width={S} height={d} className="strip" style={fade(go, 1.5)} />
        <text x={S / 2} y={S + d + 22} textAnchor="middle" className="lbl acc" style={fade(go, 1.6)}>150</text>
        <rect x={S + 2} y={S + 2} width={d} height={d} className="corner" style={fade(go, 2.1)} />
        <text x={S + d + 10} y={S + 15} className="lbl good" style={fade(go, 2.2)}>9</text>
      </svg>
      <Note go={go} d={2.5}><span style={ACC}>150 + 150</span> son 3 centenas más</Note>
      <Total go={go} d={2.9} left="2.800 + 9" right="2.809" />
    </Frame>
  );
}

function Cua50Rule() {
  const { go, replay, n } = useReplay(200);
  return (
    <Frame {...{ go, n, replay }}>
      <Minis go={go} items={[
        { t: "47²", mid: <>25 − 3 = <span style={ACC}>22</span> · 3 × 3 = 09</>, end: <>22<Bar />09 <Eq /> <span style={GOOD}>2.209</span></> },
        { t: "512²", mid: <>250 + 12 = <span style={ACC}>262</span> · 12 × 12 = 144</>, end: <>262<Bar />144 <Eq /> <span style={GOOD}>262.144</span></> },
      ]} />
    </Frame>
  );
}

// ---------------------------------------------------------------- cuadrados cerca de 100

const Cua100Hook = () => <Halves title="97²" left={["97 − 3", "94"]} right={["3 × 3", "09"]} total="9.409" />;
const Cua100Why = () => <AreaMinus z={100} a={3} b={3} first="94 centenas y algo" label="100 por 100 sin dos franjas de 3 es 9.400; la esquina de 9 vuelve: 9.409" />;

function Cua100Rule() {
  const { go, replay, n } = useReplay(200);
  return (
    <Frame {...{ go, n, replay }}>
      <Minis go={go} items={[
        { t: "112²", mid: <>112 + 12 = <span style={ACC}>124</span> · 12 × 12 = 144</>, end: <>12.400 + 144 <Eq /> <span style={GOOD}>12.544</span></> },
        { t: "1.007²", mid: <>1.007 + 7 = <span style={ACC}>1.014</span> · 7 × 7 = 49</>, end: <>1.014<Bar /><span style={ACC}>0</span>49</> },
      ]} />
    </Frame>
  );
}

// ---------------------------------------------------------------- raíz exacta

/** Las primeras cifras dan la decena y la última, dos candidatos. */
function Raiz2Hook() {
  const { go, replay, n } = useReplay(250);
  return (
    <Frame gap={12} {...{ go, n, replay }}>
      <span className="fm-title" style={rise(go, 0)}><span className="muted">√</span><span style={ACC}>5.3</span>2<span style={SKY}>9</span></span>
      <div className="fm-two">
        <span style={rise(go, 0.6)}><small>53: entre 49 y 64</small><b style={ACC}>7_</b><em>7 × 7 = 49</em></span>
        <span style={rise(go, 1.3)}><small>termina en 9</small><b style={SKY}>3 o 7</b><em>73 o 77</em></span>
      </div>
      <Note go={go} d={2.1}>7 × 8 = 56, y 53 es menos: la menor</Note>
      <Total go={go} d={2.7} left="√5.329" right="73" />
    </Frame>
  );
}

/** La recta de 70 a 80: 75 parte el tramo y su cuadrado se sabe. */
function Raiz2Why() {
  const { go, replay, n } = useReplay(300);
  const x = (v: number) => 24 + (v - 70) * 29.2;
  return (
    <Frame gap={8} {...{ go, n, replay }}>
      <svg className="nline" viewBox="0 0 340 146" role="img" aria-label="75 al cuadrado es 5.625; 5.329 es menos, así que la raíz es 73 y no 77">
        <rect x={x(70)} y="56" width={x(75) - x(70)} height="28" rx="6" className="fm-side" style={fade(go, 1.6)} />
        <line x1={x(70)} x2={x(80)} y1="70" y2="70" className="axis" />
        {Array.from({ length: 11 }, (_, k) => <line key={k} x1={x(70 + k)} x2={x(70 + k)} y1={k % 5 ? 65 : 60} y2={k % 5 ? 75 : 80} className="tick" style={fade(go, 0.1 + k * 0.03)} />)}
        <text x={x(70)} y="104" textAnchor="middle" className="lbl" style={fade(go, 0.3)}>70</text>
        <text x={x(80)} y="104" textAnchor="middle" className="lbl" style={fade(go, 0.3)}>80</text>
        <g style={fade(go, 0.7)}><circle cx={x(73)} cy="70" r="6" className="dot" /><circle cx={x(77)} cy="70" r="6" className="dot" /><text x={x(73)} y="104" textAnchor="middle" className="lbl strong md-stop">73</text><text x={x(77)} y="104" textAnchor="middle" className="lbl strong md-stop">77</text></g>
        <g style={fade(go, 1.1)}><line x1={x(75)} x2={x(75)} y1="40" y2="86" className="fc-ref" /><text x={x(75)} y="30" textAnchor="middle" className="lbl acc md-stop">75² = 5.625</text></g>
        <g style={fade(go, 1.9)}><circle cx={x(73)} cy="70" r="8" className="dot good" /><text x={x(72.4)} y="134" textAnchor="middle" className="lbl good">5.329 es menos</text></g>
      </svg>
      <Note go={go} d={2.4}>75² sale de 7 × 8 = 56 y pega 25</Note>
    </Frame>
  );
}

function Raiz2Rule() {
  const { go, replay, n } = useReplay(200);
  const ends: [string, string][] = [["1", "1 o 9"], ["4", "2 u 8"], ["9", "3 o 7"], ["6", "4 o 6"], ["5", "5"]];
  return (
    <Frame gap={12} {...{ go, n, replay }}>
      <div className="fm-ends" role="img" aria-label="Si termina en 1, la raíz termina en 1 o 9; en 4, 2 u 8; en 9, 3 o 7; en 6, 4 o 6; en 5, 5">
        <small style={rise(go, 0)}>termina en</small><small style={rise(go, 0)}>la raíz, en</small>
        {ends.map(([a, b], k) => <span key={a} style={rise(go, 0.2 + k * 0.2)}><b style={SKY}>{a}</b><b>{b}</b></span>)}
      </div>
      <Note go={go} d={1.5}>151 no llega a 12 × 13 = 156: la menor</Note>
      <Total go={go} d={2} left="√15.129" right="123" />
    </Frame>
  );
}

// ---------------------------------------------------------------- divisibilidad

/** Las cifras de 711 bajan y se suman. */
function DiviHook() {
  const { go, replay, n } = useReplay(250);
  return (
    <Frame gap={12} {...{ go, n, replay }}>
      <div className="fm-digits" role="img" aria-label="7 más 1 más 1 es 9">
        {["7", "1", "1"].map((c, k) => [k > 0 && <i key={`p${k}`} style={fade(go, 0.9)}>+</i>, <b key={k} style={rise(go, 0.1 + k * 0.15)}>{c}</b>])}
        <i style={fade(go, 1.4)}>=</i><b className="on" style={rise(go, 1.5)}>9</b>
      </div>
      <Note go={go} d={2}>9 está en la tabla del 9: divide justo</Note>
      <Total go={go} d={2.5} left="711 ÷ 9" right="79" />
    </Frame>
  );
}

/** 700 = 7 × 99 + 7 · 10 = 9 + 1 · 1: al sacar los nueves quedan las cifras. */
function DiviWhy() {
  const { go, replay, n } = useReplay(300);
  const rows: [string, string, string][] = [["700", "7 × 99", "7"], ["10", "9", "1"], ["1", "", "1"]];
  return (
    <Frame gap={14} {...{ go, n, replay }}>
      <div className="fm-nines" role="img" aria-label="700 son 7 veces 99 y sobran 7; 10 es 9 y sobra 1; y queda 1">
        <small /><small style={rise(go, 0.3)}>nueves justos</small><small style={rise(go, 0.6)}>sobra</small>
        {rows.map(([a, b, c], k) => [
          <b key={`${k}a`} style={rise(go, 0.1 + k * 0.5)}>{a}</b>,
          <span key={`${k}b`} className={b ? "" : "none"} style={fade(go, 0.4 + k * 0.5)}>{b}</span>,
          <em key={`${k}c`} style={rise(go, 0.6 + k * 0.5)}>{c}</em>,
        ])}
      </div>
      <Total go={go} d={2.3} left="7 + 1 + 1" right="9" />
    </Frame>
  );
}

function DiviRule() {
  const { go, replay, n } = useReplay(200);
  const rows: [string, string, string][] = [
    ["4", "las dos últimas", "1.316: 16"], ["8", "las tres últimas", "5.120: 120"], ["6", "par, y también por 3", "714: 12"], ["11", "suma de a dos cifras", "1.848: 66"], ["7", "2 × centenas + resto", "371: 77"],
  ];
  return (
    <Frame gap={8} {...{ go, n, replay }}>
      <div className="fm-rules">
        {rows.map(([d, t, ex], k) => <div key={d} style={rise(go, 0.1 + k * 0.3)}><b>{d}</b><span>{t}</span><em>{ex}</em></div>)}
      </div>
    </Frame>
  );
}

// ---------------------------------------------------------------- séptimos

/** Las seis cifras en ronda. `from` es el lugar donde parte; `rests` muestra adentro el resto que da cada cifra. */
function Wheel({ go, from, rests, at = 0.8 }: { go: boolean; from: number; rests?: number[]; at?: number }) {
  const C = 105, R = 72;
  const pos = (k: number, r = R) => { const a = ((k * 60 - 90) * Math.PI) / 180; return [C + r * Math.cos(a), C + r * Math.sin(a)]; };
  return (
    <svg className="fm-wheel" viewBox="0 0 210 210" role="img" aria-label={`La rueda 142857, desde el ${WHEEL[from]}`}>
      <circle cx={C} cy={C} r={R} className="fm-rim" />
      {[...WHEEL].map((_, i) => {
        const k = (from + i) % 6, [x0, y0] = pos(k), [x1, y1] = pos(k + 1);
        return i < 5 && <path key={i} d={`M ${x0} ${y0} A ${R} ${R} 0 0 1 ${x1} ${y1}`} className="fm-arc" style={draw(go, 78, at + i * 0.32, 0.32)} />;
      })}
      {[...WHEEL].map((c, k) => {
        const [x, y] = pos(k), i = (k - from + 6) % 6, [rx, ry] = pos(k, 40);
        return (
          <g key={k} style={fade(go, 0.05 * k)}>
            <circle cx={x} cy={y} r="22" className="fm-stop" />
            <circle cx={x} cy={y} r="22" className={i ? "fm-stop on" : "fm-stop first"} style={fade(go, at + i * 0.32)} />
            <text x={x} y={y + 9} textAnchor="middle" className="fm-dig">{c}</text>
            {rests && <text x={rx} y={ry + 5} textAnchor="middle" className="lbl sky fc-sky" style={fade(go, at + i * 0.32)}>{rests[k]}</text>}
          </g>
        );
      })}
    </svg>
  );
}

function SeptimosHook() {
  const { go, replay, n } = useReplay(250);
  return (
    <Frame title="3/7 parte en el 4" gap={8} {...{ go, n, replay }}>
      <Wheel go={go} from={1} />
      <span className="fm-title" style={rise(go, 2.8)}><span className="muted">0,</span>428571</span>
    </Frame>
  );
}

function SeptimosWhy() {
  const { go, replay, n } = useReplay(300);
  return (
    <Frame gap={8} {...{ go, n, replay }}>
      <Wheel go={go} from={0} rests={[1, 3, 2, 6, 4, 5]} at={0.7} />
      <Note go={go} d={2.8}>Adentro, el <span style={SKY}>resto</span>: 10 ÷ 7 da 1 y sobran 3</Note>
      <Note go={go} d={3.3}>30 ÷ 7 da 4 y sobran 2, y así hasta volver al 1</Note>
    </Frame>
  );
}

/** Las cifras ordenadas: 5/7 parte en la quinta. */
function SeptimosRule() {
  const { go, replay, n } = useReplay(200);
  return (
    <Frame gap={12} {...{ go, n, replay }}>
      <div className="fm-order" role="img" aria-label="1/7 parte con 1, 2/7 con 2, 3/7 con 4, 4/7 con 5, 5/7 con 7 y 6/7 con 8">
        {SORTED.map((c, k) => <span key={c} className={k === 4 ? "on" : ""} style={rise(go, 0.1 + k * 0.12)}><small>{k + 1}/7</small><b>{c}</b></span>)}
      </div>
      <div className="mini-line" style={rise(go, 1.2)}>5/7 <span className="muted">≈</span> <span style={GOOD}>71,43%</span></div>
      <i className="sep" style={fade(go, 1.8)} />
      <Note go={go} d={2}>23 ÷ 7 = 3 y 2/7: 3,2857…</Note>
      <div className="mini-line" style={rise(go, 2.5)}>23 ÷ 7 <span className="muted">≈</span> <span style={GOOD}>3,29</span></div>
    </Frame>
  );
}

export const FORMA_VISUALS: Record<string, () => ReactElement> = {
  "factores-hook": FactoresHook, "factores-why": FactoresWhy, "factores-rule": FactoresRule,
  "base50-hook": Base50Hook, "base50-why": Base50Why, "base50-rule": Base50Rule,
  "misma-hook": MismaHook, "misma-why": MismaWhy, "misma-rule": MismaRule,
  "cua50-hook": Cua50Hook, "cua50-why": Cua50Why, "cua50-rule": Cua50Rule,
  "cua100-hook": Cua100Hook, "cua100-why": Cua100Why, "cua100-rule": Cua100Rule,
  "raiz2-hook": Raiz2Hook, "raiz2-why": Raiz2Why, "raiz2-rule": Raiz2Rule,
  "divi-hook": DiviHook, "divi-why": DiviWhy, "divi-rule": DiviRule,
  "septimos-hook": SeptimosHook, "septimos-why": SeptimosWhy, "septimos-rule": SeptimosRule,
};
