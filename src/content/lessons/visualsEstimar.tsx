// Visuales animados de Estimar (hito 6·1): dos cifras, corregir el redondeo, dividir por casi redondo y entre dos cotas.
// Las cuentas que muestran están en EZ y se verifican en tests/estimar.test.ts.
import type { CSSProperties, ReactElement, ReactNode } from "react";
import { fmt } from "../../core/facts";
import { ACC, GOOD, fade, rise, useReplay } from "./kit";
import { BAD, Frame, NOTE, grow } from "./visualsChile";

const LINE = (size = 24): CSSProperties => ({ fontSize: size, display: "flex", gap: 9, alignItems: "baseline", justifyContent: "center", whiteSpace: "nowrap" });

/** Las cuentas de los visuales, para el test. */
export const EZ = {
  dos: { a: 158, b: 371, exact: 58618, two: 59200, one: 80000 },
  /** peor caso: [número, a dónde pasa, % que se mueve (redondeado)] */
  worst: { one: [150, 200, 33], two: [105, 110, 5] },
  zeros: { a: 4870, b: 213, x: 49, y: 21, prod: 1029, zeros: 3, approx: 1029000 },
  fix: { n: 48, round: 50, b: 73, prod: 3650, pct: 4, cut: 146, exact: 3504, wrongPct: 4.2 },
  two: { p: -4, q: 2.5, net: -1.5, prod: 10000, fix: 150, approx: 9850, exact: 9840 },
  div: { a: 4500, n: 48, round: 50, q: 90, pct: 4, up: 3.6, approx: 93.6, gone: 2, freed: 180, each: 3.75, exact: 93.75 },
  div2: { a: 7000, n: 102, round: 100, q: 70, pct: 2, down: 1.4, approx: 68.6, exact: 68.63 },
  mid: { lo: 100, hi: 10000, mid: 1000, avg: 5050, avgLo: 50, avgHi: 2 },
};

// ---------------------------------------------------------------- dos cifras

/** Escala de las barras del gancho: 84.000 = ancho completo. */
const DOS_SCALE = 84000;

function DosHook() {
  const { go, replay, n } = useReplay(250);
  const { exact, two, one } = EZ.dos;
  const rows: { k: string; v: number; cls: string; tone?: CSSProperties; note: string }[] = [
    { k: "exacto", v: exact, cls: "", note: "" },
    { k: "2 cifras", v: two, cls: "good", tone: GOOD, note: "a 1%" },
    { k: "1 cifra", v: one, cls: "bad", tone: BAD, note: "a 36%" },
  ];
  return (
    <Frame n={n} replay={replay} gap={10}>
      <div className="num" style={{ ...LINE(26), ...rise(go, 0) }}>158 <span className="muted">×</span> 371</div>
      <div className="num" style={{ ...LINE(34), ...rise(go, 0.6) }}>
        <span><span style={ACC}>16</span>0</span><span className="muted">×</span><span><span style={ACC}>37</span>0</span>
      </div>
      <div className="es-bars">
        {rows.map((r, k) => (
          <div key={r.k} className="hrow" style={fade(go, 1.1 + k * 0.6)}>
            <span className="hlab">{r.k}</span>
            <div className="htrack"><i className={r.cls} style={grow(go, r.v / DOS_SCALE, 1.2 + k * 0.6)} /></div>
            <span className="hval num" style={r.tone}>{fmt(r.v)}{r.note && <small>{r.note}</small>}</span>
          </div>
        ))}
        <span className="es-mark" style={{ ["--at" as string]: exact / DOS_SCALE, ...fade(go, 1.9) }} />
      </div>
    </Frame>
  );
}

/** Una recta de 100 a 200 con marcas cada `step`: el número salta a la marca más cercana. */
function RoundRuler({ go, step, from, to, pct, d, tone, title }: { go: boolean; step: number; from: number; to: number; pct: string; d: number; tone: "bad" | "good"; title: string }) {
  const x = (v: number) => 24 + ((v - 100) / 100) * 292;
  const ticks = Array.from({ length: 100 / step + 1 }, (_, k) => 100 + k * step);
  const len = 40 + Math.abs(x(to) - x(from)) * 1.3;
  return (
    <svg className="nline" viewBox="0 0 340 96" role="img" aria-label={`${title}: ${from} pasa a ${to}, ${pct}`} style={rise(go, d)}>
      <text x="24" y="16" className="lbl es-t">{title}</text>
      <line x1={x(100)} y1="58" x2={x(200)} y2="58" className="axis" />
      {ticks.map((v) => <line key={v} x1={x(v)} y1={v % 100 ? 53 : 48} x2={x(v)} y2={v % 100 ? 63 : 68} className="tick" />)}
      <path d={`M ${x(from)} 50 Q ${(x(from) + x(to)) / 2} ${to - from > 20 ? 14 : 34} ${x(to)} 50`} className={`jump ${tone}`} style={{ strokeDasharray: len, strokeDashoffset: go ? 0 : len, transition: `stroke-dashoffset .6s var(--ease) ${d + 0.5}s` }} />
      <circle cx={x(from)} cy="58" r="5.5" className="dot" />
      <circle cx={x(to)} cy="58" r="5.5" className={`dot ${tone}`} style={fade(go, d + 0.9)} />
      <text x={x(from)} y="86" textAnchor={from < 110 ? "end" : "middle"} dx={from < 110 ? 6 : 0} className="lbl">{from}</text>
      <text x={x(to)} y="86" textAnchor={to < 120 ? "start" : "middle"} dx={to < 120 ? -4 : 0} className={`lbl ${tone}`} style={fade(go, d + 0.9)}>{to}</text>
      <text x="316" y="16" textAnchor="end" className={`lbl big ${tone}`} style={fade(go, d + 1.1)}>{pct}</text>
    </svg>
  );
}

function DosWhy() {
  const { go, replay, n } = useReplay(250);
  const { one, two } = EZ.worst;
  return (
    <Frame n={n} replay={replay} gap={14}>
      <span className="eyebrow" style={rise(go, 0)}>Lo peor que puede pasar</span>
      <RoundRuler go={go} step={100} from={one[0]} to={one[1]} pct={`+${one[2]}%`} d={0.2} tone="bad" title="Con una cifra" />
      <RoundRuler go={go} step={10} from={two[0]} to={two[1]} pct={`+${two[2]}%`} d={1.6} tone="good" title="Con dos cifras" />
    </Frame>
  );
}

/** Los ceros que se sacan, como fichas que después vuelven al final del resultado. */
const Zeros = ({ k, on, d }: { k: number; on: boolean; d: number }) => (
  <span className="es-zeros">
    {Array.from({ length: k }, (_, i) => (
      <i key={i} style={{ opacity: on ? 1 : 0, transform: on ? "none" : "translateY(-14px)", transition: `opacity .35s ${d + i * 0.14}s, transform .5s var(--ease) ${d + i * 0.14}s` }}>0</i>
    ))}
  </span>
);

function DosRule() {
  const { go, replay, n } = useReplay(200);
  const z = EZ.zeros;
  return (
    <Frame n={n} replay={replay} gap={12}>
      <div className="es-split num">
        <span className="muted" style={rise(go, 0)}>{fmt(z.a)}</span><span className="muted" style={fade(go, 0.3)}>→</span><b style={{ ...ACC, ...rise(go, 0.4) }}>{z.x}</b><Zeros k={2} on={go} d={0.7} />
        <span className="muted" style={rise(go, 0.9)}>{fmt(z.b)}</span><span className="muted" style={fade(go, 1.2)}>→</span><b style={{ ...ACC, ...rise(go, 1.3) }}>{z.y}</b><Zeros k={1} on={go} d={1.6} />
      </div>
      <div className="num" style={{ ...LINE(28), ...rise(go, 2.2) }}><span style={ACC}>{z.x} × {z.y}</span><span className="muted">=</span><span>{fmt(z.prod)}</span></div>
      <div className="num" style={{ ...LINE(38), alignItems: "center", ...rise(go, 2.9) }}><span style={GOOD}>{fmt(z.prod)}</span><Zeros k={z.zeros} on={go} d={3.2} /></div>
      <span style={{ ...NOTE, ...fade(go, 3.9) }}>≈ {fmt(z.approx)}, un millón y un poco</span>
    </Frame>
  );
}

// ---------------------------------------------------------------- corregir el redondeo

/** El rectángulo de 50 × 73 a escala (5 px por unidad de ancho): la franja de 2 se corta y cae. */
function AjusteHook() {
  const { go, replay, n } = useReplay(250);
  const f = EZ.fix;
  const u = 5, W = f.n * u, S = (f.round - f.n) * u, H = 104;
  return (
    <Frame n={n} replay={replay} gap={8}>
      <svg className="area wide" viewBox="-34 -24 330 178" role="img" aria-label="50 por 73 es 3.650; se quita una franja de 2, el 4%: 146. Quedan 3.504">
        <rect x="0" y="0" width={W} height={H} className="sq" style={fade(go, 0)} />
        <rect x={W} y="0" width={S} height={H} className="gone" style={{ opacity: go ? 1 : 0, transform: go ? "translate(7px, 16px) rotate(3deg)" : "none", transformBox: "fill-box", transformOrigin: "bottom left", transition: "opacity .4s, transform .8s var(--ease) 1.5s" }} />
        <text x={(W + S) / 2} y="-8" textAnchor="middle" className="lbl acc" style={fade(go, 0.2)}>50</text>
        <text x="-9" y={H / 2 + 6} textAnchor="end" className="lbl" style={fade(go, 0.2)}>73</text>
        <text x={W / 2} y={H / 2 - 2} textAnchor="middle" className="lbl big" style={fade(go, 0.5)}>50 × 73 = 3.650</text>
        <text x={W / 2} y={H / 2 + 22} textAnchor="middle" className="lbl" style={fade(go, 2.0)}>quedan 48 de los 50</text>
        <text x={W + S + 14} y={H + 38} textAnchor="end" className="lbl bad" style={fade(go, 1.8)}>4% de 3.650 = 146</text>
      </svg>
      <div className="num" style={{ ...LINE(24), ...rise(go, 2.6) }}>3.650 <span className="muted">−</span> <span style={BAD}>146</span> <span className="muted">=</span> <span style={{ ...GOOD, fontSize: 38 }}>3.504</span></div>
    </Frame>
  );
}

/** 50 piezas (10 × 5); las últimas `gone` se van. */
function Fifty({ go, gone, round = false, d = 1.2 }: { go: boolean; gone: number; round?: boolean; d?: number }) {
  return (
    <div className={`es-fifty${round ? " round" : ""}`} aria-hidden="true">
      {Array.from({ length: 50 }, (_, k) => {
        const out = k >= 50 - gone;
        return <i key={k} className={out ? "out" : ""} style={{ opacity: go ? 1 : 0, transform: go && out ? "translateY(7px) scale(.86)" : "none", transition: `opacity .3s ${k * 0.012}s, transform .6s var(--ease) ${d}s` }} />;
      })}
    </div>
  );
}

function AjusteWhy() {
  const { go, replay, n } = useReplay(250);
  const f = EZ.fix;
  return (
    <Frame n={n} replay={replay} gap={12}>
      <span className="eyebrow" style={rise(go, 0)}>50 bloques de 73</span>
      <Fifty go={go} gone={2} />
      <div className="es-vs">
        <div className="good" style={rise(go, 1.8)}><small>contra el 50</small><b className="num">2 ÷ 50 = 4%</b><span>calza exacto</span></div>
        <div className="bad" style={rise(go, 2.4)}><small>contra el 48</small><b className="num">2 ÷ 48 ≈ {fmt(f.wrongPct)}%</b><span>quita de más</span></div>
      </div>
    </Frame>
  );
}

/** La recta de los %: parte en 0, baja 4, sube 2,5 y queda en −1,5. */
function AjusteRule() {
  const { go, replay, n } = useReplay(200);
  const t = EZ.two;
  const x = (p: number) => 170 + p * 30;
  const arrow = (from: number, to: number, y: number, cls: string, d: number) => {
    const len = Math.abs(x(to) - x(from)), s = Math.sign(to - from);
    return (
      <g className={cls}>
        <line x1={x(from)} y1={y} x2={x(to) - s * 7} y2={y} className="es-arrow" style={{ strokeDasharray: len, strokeDashoffset: go ? 0 : len, transition: `stroke-dashoffset .6s var(--ease) ${d}s` }} />
        <path d={`M ${x(to)} ${y} l ${-s * 10} -6 v 12 z`} className="es-tip" style={fade(go, d + 0.4)} />
      </g>
    );
  };
  return (
    <Frame n={n} replay={replay} gap={8}>
      <svg className="nline" viewBox="0 0 340 128" role="img" aria-label="Menos 4 más 2,5 queda en menos 1,5 por ciento">
        <text x={x(-2)} y="18" textAnchor="middle" className="lbl acc" style={fade(go, 0.4)}>48: −4%</text>
        {arrow(0, t.p, 30, "acc", 0.3)}
        <text x={x(-2.75) + 52} y="50" textAnchor="start" className="lbl" style={fade(go, 1.4)}>205: +2,5%</text>
        {arrow(t.p, t.p + t.q, 56, "ink", 1.3)}
        <line x1={x(-5)} y1="84" x2={x(5)} y2="84" className="axis" />
        {[-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5].map((p) => <line key={p} x1={x(p)} y1={p ? 80 : 74} x2={x(p)} y2={p ? 88 : 94} className="tick" />)}
        <line x1={x(t.net)} y1="60" x2={x(t.net)} y2="84" className="es-drop" style={fade(go, 2.1)} />
        <circle cx={x(t.net)} cy="84" r="6.5" className="dot good" style={fade(go, 2.2)} />
        <text x={x(0)} y="114" textAnchor="middle" className="lbl">0</text>
        <text x={x(t.net)} y="114" textAnchor="middle" className="lbl good" style={fade(go, 2.2)}>−1,5%</text>
      </svg>
      <div className="num" style={{ ...LINE(26), ...rise(go, 2.8) }}>{fmt(t.prod)} <span className="muted">−</span> {t.fix} <span className="muted">=</span> <span style={GOOD}>{fmt(t.approx)}</span></div>
      <span style={{ ...NOTE, ...fade(go, 3.4) }}>el exacto es {fmt(t.exact)}</span>
    </Frame>
  );
}

// ---------------------------------------------------------------- dividir por casi redondo

interface Side { top: string; big: string; pct: string }

/** Un balancín: el divisor en un lado y el resultado en el otro. Si uno baja, el otro sube. */
function Seesaw({ go, left, right, leftDown }: { go: boolean; left: Side; right: Side; leftDown: boolean }) {
  const deg = leftDown ? -9 : 9;
  const move = (down: boolean): CSSProperties => ({ transform: go ? `translateY(${down ? 17 : -17}px)` : "none", transition: "transform .9s var(--ease) 1.1s" });
  const box = (x: number, s: Side, down: boolean, cls: string) => (
    <g style={move(down)}>
      <rect x={x - 66} y="34" width="132" height="56" rx="14" className={`es-box ${cls}`} />
      <text x={x} y="54" textAnchor="middle" className="lbl es-t">{s.top}</text>
      <text x={x} y="80" textAnchor="middle" className="lbl big">{s.big}</text>
      <text x={x} y="22" textAnchor="middle" className={`lbl ${cls}`} style={fade(go, 1.7)}>{s.pct}</text>
    </g>
  );
  return (
    <svg className="nline es-saw" viewBox="0 -8 340 156" role="img" aria-label={`${left.top} ${left.pct}, ${right.top} ${right.pct}`}>
      <rect x="38" y="94" width="264" height="7" rx="3.5" className="es-plank" style={{ transform: go ? `rotate(${deg}deg)` : "none", transformBox: "fill-box", transformOrigin: "center", transition: "transform .9s var(--ease) 1.1s" }} />
      <path d="M170 100 L188 134 H152 Z" className="es-pivot" />
      {box(80, left, leftDown, "acc")}
      {box(260, right, !leftDown, "good")}
    </svg>
  );
}

function CasiHook() {
  const { go, replay, n } = useReplay(250);
  return (
    <Frame n={n} replay={replay} gap={6}>
      <div className="num" style={{ ...LINE(24), ...rise(go, 0) }}>4.500 <span className="muted">÷</span> <span style={ACC}>50</span> <span className="muted">=</span> 90</div>
      <Seesaw go={go} left={{ top: "divisor", big: "50 → 48", pct: "−4%" }} right={{ top: "resultado", big: "90 → 93,6", pct: "+4%" }} leftDown />
      <div className="num" style={{ ...LINE(24), ...rise(go, 2.3) }}>90 <span className="muted">+</span> 3,6 <span className="muted">=</span> <span style={{ ...GOOD, fontSize: 34 }}>93,6</span></div>
      <span style={{ ...NOTE, ...fade(go, 2.8) }}>el exacto es 93,75</span>
    </Frame>
  );
}

function CasiWhy() {
  const { go, replay, n } = useReplay(250);
  const d = EZ.div;
  return (
    <Frame n={n} replay={replay} gap={12}>
      <span className="eyebrow" style={rise(go, 0)}>50 personas, 90 para cada una</span>
      <Fifty go={go} gone={d.gone} round />
      <div className="es-steps num">
        <span style={rise(go, 1.7)}><small>dos no llegan</small><span style={BAD}>2 × 90 = 180</span></span>
        <span style={rise(go, 2.4)}><small>entre los otros 48</small><span style={ACC}>180 ÷ 48 = 3,75</span></span>
        <span style={rise(go, 3.1)}><small>cada uno</small><b style={GOOD}>90 + 3,75 = 93,75</b></span>
      </div>
    </Frame>
  );
}

function CasiRule() {
  const { go, replay, n } = useReplay(200);
  return (
    <Frame n={n} replay={replay} gap={6}>
      <div className="num" style={{ ...LINE(24), ...rise(go, 0) }}>7.000 <span className="muted">÷</span> <span style={ACC}>100</span> <span className="muted">=</span> 70</div>
      <Seesaw go={go} left={{ top: "divisor", big: "100 → 102", pct: "+2%" }} right={{ top: "resultado", big: "70 → 68,6", pct: "−2%" }} leftDown={false} />
      <div className="num" style={{ ...LINE(24), ...rise(go, 2.3) }}>70 <span className="muted">−</span> 1,4 <span className="muted">=</span> <span style={{ ...GOOD, fontSize: 34 }}>68,6</span></div>
      <span style={{ ...NOTE, ...fade(go, 2.8) }}>el exacto es 68,63</span>
    </Frame>
  );
}

// ---------------------------------------------------------------- entre dos cotas

function CotasHook() {
  const { go, replay, n } = useReplay(250);
  const row = (k: string, v: number, zeros: number, cls: string, d: number) => (
    <div className={`es-bound ${cls}`} style={rise(go, d)}>
      <small>{k}</small>
      <b className="num">{fmt(v)}</b>
      <span className="es-beads" aria-label={`${zeros} ceros`}>{Array.from({ length: zeros }, (_, i) => <i key={i} style={{ opacity: go ? 1 : 0, transform: go ? "none" : "scale(.3)", transition: `opacity .3s ${d + 0.3 + i * 0.12}s, transform .4s var(--ease) ${d + 0.3 + i * 0.12}s` }} />)}</span>
    </div>
  );
  return (
    <Frame n={n} replay={replay} gap={8}>
      {row("seguro más que", EZ.mid.lo, 2, "", 0.1)}
      {row("tu número", EZ.mid.mid, 3, "mid", 2.0)}
      {row("seguro menos que", EZ.mid.hi, 4, "", 1.0)}
      <span style={{ ...NOTE, ...fade(go, 3.0) }}>cada cuenta es un cero: entre 2 y 4 está el 3</span>
    </Frame>
  );
}

/** Regla donde cada paso igual multiplica por 10: qué tan lejos queda `v` del piso y del techo. */
function LogRuler({ go, v, label, left, right, tone, d }: { go: boolean; v: number; label: string; left: string; right: string; tone: "good" | "bad"; d: number }) {
  const x = (k: number) => 36 + ((Math.log10(k) - 2) / 2) * 262;
  const arc = (a: number, b: number, dd: number) => {
    const len = Math.abs(b - a) * 1.35 + 20;
    return <path d={`M ${a} 54 Q ${(a + b) / 2} ${54 - Math.min(44, Math.abs(b - a) * 0.42 + 8)} ${b} 54`} className={`jump ${tone}`} style={{ strokeDasharray: len, strokeDashoffset: go ? 0 : len, transition: `stroke-dashoffset .6s var(--ease) ${dd}s` }} />;
  };
  return (
    <svg className="nline" viewBox="0 0 340 98" role="img" aria-label={`${label}: el piso está a ${left} y el techo a ${right}`} style={rise(go, d)}>
      <line x1={x(100)} y1="62" x2={x(10000)} y2="62" className="axis" />
      {[100, 1000, 10000].map((k) => <line key={k} x1={x(k)} y1="55" x2={x(k)} y2="69" className="tick" />)}
      {arc(x(v), x(100), d + 0.5)}
      {arc(x(v), x(10000), d + 0.9)}
      <circle cx={x(v)} cy="62" r="6.5" className={`dot ${tone}`} />
      <text x={(x(v) + x(100)) / 2} y="22" textAnchor="middle" className={`lbl ${tone}`} style={fade(go, d + 0.8)}>{left}</text>
      <text x={(x(v) + x(10000)) / 2} y="22" textAnchor="middle" className={`lbl ${tone}`} style={fade(go, d + 1.2)}>{right}</text>
      <text x={x(100)} y="90" textAnchor="middle" className="lbl">100</text>
      <text x={x(v)} y="90" textAnchor="middle" className={`lbl ${tone}`} dx={v > 3000 ? -14 : 0}>{label}</text>
      <text x={x(10000) + (v > 3000 ? 10 : 0)} y="90" textAnchor="middle" className="lbl">10.000</text>
    </svg>
  );
}

function CotasWhy() {
  const { go, replay, n } = useReplay(250);
  const m = EZ.mid;
  return (
    <Frame n={n} replay={replay} gap={12}>
      <span className="eyebrow" style={rise(go, 0)}>¿A cuántas veces está cada cota?</span>
      <LogRuler go={go} v={m.mid} label="1.000" left="× 10" right="× 10" tone="good" d={0.2} />
      <LogRuler go={go} v={m.avg} label="5.050" left={`× ${m.avgLo}`} right={`× ${m.avgHi}`} tone="bad" d={1.8} />
    </Frame>
  );
}

function CotasRule() {
  const { go, replay, n } = useReplay(200);
  const cell = (k: string, a: ReactNode, d: number) => <div className="es-line" style={rise(go, d)}><small>{k}</small><span className="num">{a}</span></div>;
  return (
    <Frame n={n} replay={replay} gap={10}>
      <div className="es-cards">
        <div style={rise(go, 0.1)}>
          <b className="num">2.000 <small>y</small> 400.000</b>
          {cell("cifras", <>2 y 4 → <em>3</em></>, 0.5)}
          {cell("ceros", <>3 y 5 → <em>4</em></>, 1.0)}
          <strong className="num" style={rise(go, 1.5)}>30.000</strong>
        </div>
        <div style={rise(go, 2.0)}>
          <b className="num">2.000 <small>y</small> 40.000</b>
          {cell("cifras", <>2 y 4 → <em>3</em></>, 2.4)}
          {cell("ceros", <>3 + 4 = 7 → 6 → <em>3</em></>, 2.9)}
          <strong className="num" style={rise(go, 3.4)}><span>3.000 × 3 =</span> 9.000</strong>
        </div>
      </div>
      <span style={{ ...NOTE, ...fade(go, 4.0) }}>× 3 porque el medio cero vale 3,16</span>
    </Frame>
  );
}

export const ESTIMAR_VISUALS: Record<string, () => ReactElement> = {
  "dos-hook": DosHook, "dos-why": DosWhy, "dos-rule": DosRule,
  "ajuste-hook": AjusteHook, "ajuste-why": AjusteWhy, "ajuste-rule": AjusteRule,
  "casi-hook": CasiHook, "casi-why": CasiWhy, "casi-rule": CasiRule,
  "cotas-hook": CotasHook, "cotas-why": CotasWhy, "cotas-rule": CotasRule,
};
