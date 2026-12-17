// Visuales animados de Valorar (hito 3b·4): payback y LTV/CAC, traer al presente, y de EV a patrimonio.
// Las cuentas que muestran se verifican en tests/valorar.test.ts.
import type { CSSProperties, ReactElement } from "react";
import { ACC, GOOD, fade, rise, useReplay } from "./kit";
import { BAD, Frame, Ledger, NOTE, grow } from "./visualsChile";

const BIG = (size = 24): CSSProperties => ({ fontSize: size, display: "flex", gap: 8, alignItems: "baseline", flexWrap: "wrap", justifyContent: "center" });

/** Las cuentas de los visuales, para el test. */
export const VZ = {
  pb: { inv: 600, flow: 150, years: 4 },
  ltv: { margin: 20, churn: 5, life: 20, ltv: 400, cac: 100, ratio: 4, cacMonths: 5 },
  pv: { amount: 1000, n: 5, factor: 0.62, today: 620 },
  /** 1.000 dividido por 1,1 año a año, redondeado: lo que vale 5, 4, 3, 2, 1 y 0 años antes de llegar. */
  ladder: [1000, 909, 826, 751, 683, 621],
  anchors: [[1, 0.91], [2, 0.83], [3, 0.75], [5, 0.62], [7, 0.51], [10, 0.39]] as [number, number][],
  ann: { flow: 100, n: 5, k: 3.79, today: 379 },
  ev: { mult: 8, ebitda: 50, ev: 400, debt: 120, cash: 20, equity: 300, shares: 20, px: 15 },
  house: { house: 400, loan: 120, mine: 280, saved: 20, total: 300 },
  offer: { offer: 15, market: 12, gap: 3, premium: 25 },
};

// ---------------------------------------------------------------- payback y LTV/CAC

/** La inversión como un casillero que se llena con un bloque por año. */
function Fill({ go, blocks, labels, d = 0.4 }: { go: boolean; blocks: number; labels: string[]; d?: number }) {
  return (
    <div className="vz-fill">
      <div className="vz-fill-track">
        {Array.from({ length: blocks }, (_, k) => (
          <i key={k} style={{ opacity: go ? 1 : 0, transform: go ? "none" : "translateY(8px)", transition: `opacity .35s ${d + k * 0.45}s, transform .45s var(--ease) ${d + k * 0.45}s` }}>
            <b className="num">{labels[k]}</b>
          </i>
        ))}
      </div>
      <div className="vz-fill-axis">
        {Array.from({ length: blocks }, (_, k) => <small key={k} style={fade(go, d + 0.2 + k * 0.45)}>año {k + 1}</small>)}
      </div>
    </div>
  );
}

function PaybackHook() {
  const { go, replay, n } = useReplay(250);
  return (
    <Frame n={n} replay={replay} gap={10}>
      <span className="eyebrow" style={rise(go, 0)}>Los $600, llenándose año a año</span>
      <Fill go={go} blocks={4} labels={["150", "150", "150", "150"]} />
      <div className="num" style={{ ...BIG(24), ...rise(go, 2.4) }}>600 ÷ 150 <span className="muted">=</span> <span style={GOOD}>4 años</span></div>
    </Frame>
  );
}

function PaybackWhy() {
  const { go, replay, n } = useReplay(250);
  return (
    <Frame n={n} replay={replay} gap={10}>
      <span className="eyebrow" style={rise(go, 0)}>Lo que llevas recuperado</span>
      <Fill go={go} blocks={4} labels={["150", "300", "450", "600"]} />
      <span style={{ ...NOTE, ...fade(go, 2.3) }}>cuatro sumas de 150 = una división</span>
      <span style={{ ...NOTE, ...BAD, ...fade(go, 2.8) }}>no mira lo que viene después del año 4</span>
    </Frame>
  );
}

function PaybackRule() {
  const { go, replay, n } = useReplay(200);
  return (
    <Frame n={n} replay={replay} gap={8}>
      <span className="eyebrow" style={rise(go, 0)}>Margen 20 mil al mes · fuga 5% · CAC 100 mil</span>
      <Ledger go={go} rows={[
        { k: "vida", v: "100 ÷ 5 = 20 meses" },
        { k: "LTV", v: "20 × 20 = 400", tone: "acc" },
        { k: "LTV/CAC", v: "400 ÷ 100 = 4" },
      ]} end={{ v: "4 veces", note: "sobre 3 se suele ver como sano" }} />
      <span style={{ ...NOTE, ...fade(go, 2.6) }}>el CAC se recupera en 100 ÷ 20 = 5 meses</span>
    </Frame>
  );
}

// ---------------------------------------------------------------- traer al presente

/** Escala de las barras de traer al presente: 1.000 = ancho completo. */
const PV_SCALE = 1000;

function PresenteHook() {
  const { go, replay, n } = useReplay(250);
  return (
    <Frame n={n} replay={replay} gap={10}>
      <span className="eyebrow" style={rise(go, 0)}>$1.000 que llegan en 5 años · al 10%</span>
      <div className="dz-meta vz-wide">
        <div className="hrow"><span className="hlab">en 5 años</span><div className="htrack"><i style={grow(go, 1, 0.3)} /></div><span className="hval num" style={fade(go, 0.6)}>1.000</span></div>
        <div className="hrow"><span className="hlab">hoy</span><div className="htrack"><i className="good" style={grow(go, VZ.pv.today / PV_SCALE, 1.3)} /></div><span className="hval num" style={{ ...GOOD, ...fade(go, 1.8) }}>620</span></div>
      </div>
      <div className="num" style={{ ...BIG(22), ...rise(go, 2.2) }}>1.000 × <span style={ACC}>0,62</span> <span className="muted">=</span> <span style={GOOD}>620</span></div>
      <span style={{ ...NOTE, ...fade(go, 2.7) }}>0,62 es 1 ÷ 1,61, y 1,61 es 1,1 elevado a 5</span>
    </Frame>
  );
}

function PresenteWhy() {
  const { go, replay, n } = useReplay(250);
  const rows = VZ.ladder;
  return (
    <Frame n={n} replay={replay} gap={8}>
      <span className="eyebrow" style={rise(go, 0)}>Cada año de espera, ÷ 1,1</span>
      <div className="dz-meta vz-ladder">
        {rows.map((v, k) => (
          <div key={k} className="hrow">
            <span className="hlab">{k === 0 ? "llega" : k === rows.length - 1 ? "hoy" : `−${k}`}</span>
            <div className="htrack"><i className={k === rows.length - 1 ? "good" : ""} style={grow(go, v / PV_SCALE, 0.3 + k * 0.35)} /></div>
            <span className="hval num" style={{ ...(k === rows.length - 1 ? GOOD : {}), ...fade(go, 0.5 + k * 0.35) }}>{v === 1000 ? "1.000" : v}</span>
          </div>
        ))}
      </div>
      <span style={{ ...NOTE, ...fade(go, 2.7) }}>cinco divisiones, o un factor: 0,62</span>
    </Frame>
  );
}

function PresenteRule() {
  const { go, replay, n } = useReplay(200);
  return (
    <Frame n={n} replay={replay} gap={10}>
      <span className="eyebrow" style={rise(go, 0)}>Factores ancla al 10%</span>
      <div className="vz-anchors num">
        {VZ.anchors.map(([y, f], k) => (
          <span key={y} className={y === 7 ? "key" : ""} style={rise(go, 0.3 + k * 0.15)}><small>{y} {y === 1 ? "año" : "años"}</small><b>{String(f).replace(".", ",")}</b></span>
        ))}
      </div>
      <span style={{ ...NOTE, color: "var(--accent)", ...fade(go, 1.5) }}>a los 7 años, la mitad: la regla del 72 al revés</span>
      <span style={{ ...NOTE, ...fade(go, 2.0) }}>100 al año por 5 años: suma los factores</span>
      <div className="num" style={{ ...BIG(22), ...rise(go, 2.3) }}>100 × 3,79 <span className="muted">=</span> <span style={GOOD}>379</span></div>
    </Frame>
  );
}

// ---------------------------------------------------------------- de EV a patrimonio

/** Puente en cascada: EV, menos la deuda, más la caja, igual al patrimonio. Escala: 420 = ancho completo. */
const EV_SCALE = 420;

function Bridge({ go, d = 0.3 }: { go: boolean; d?: number }) {
  const { ev, debt, cash, equity } = VZ.ev;
  const bar = (from: number, to: number, delay: number): CSSProperties => ({
    marginLeft: `${(Math.min(from, to) / EV_SCALE) * 100}%`,
    width: go ? `${(Math.abs(to - from) / EV_SCALE) * 100}%` : "0%",
    transition: `width .6s var(--ease) ${delay}s`,
  });
  return (
    <div className="dz-meta vz-bridge">
      <div className="hrow"><span className="hlab">EV</span><div className="htrack"><i className="acc" style={bar(0, ev, d)} /></div><span className="hval num" style={{ ...ACC, ...fade(go, d + 0.4) }}>400</span></div>
      <div className="hrow"><span className="hlab">deuda</span><div className="htrack"><i className="bad" style={bar(ev - debt, ev, d + 0.8)} /></div><span className="hval num" style={{ ...BAD, ...fade(go, d + 1.2) }}>−120</span></div>
      <div className="hrow"><span className="hlab">caja</span><div className="htrack"><i className="good" style={bar(ev - debt, ev - debt + cash, d + 1.6)} /></div><span className="hval num" style={{ ...GOOD, ...fade(go, d + 2.0) }}>+20</span></div>
      <div className="hrow"><span className="hlab">tuyo</span><div className="htrack"><i className="good" style={bar(0, equity, d + 2.4)} /></div><span className="hval num" style={{ ...GOOD, ...fade(go, d + 2.8) }}>300</span></div>
    </div>
  );
}

function EvpatHook() {
  const { go, replay, n } = useReplay(250);
  return (
    <Frame n={n} replay={replay} gap={10}>
      <span className="eyebrow" style={rise(go, 0)}>EBITDA 50 × 8 · deuda 120 · caja 20</span>
      <Bridge go={go} />
      <div className="num" style={{ ...BIG(22), ...rise(go, 3.3) }}>300 ÷ 20 <span className="muted">=</span> <span style={GOOD}>$15</span></div>
      <span style={{ ...NOTE, ...fade(go, 3.7) }}>20 millones de acciones: $15 cada una</span>
    </Frame>
  );
}

function EvpatWhy() {
  const { go, replay, n } = useReplay(250);
  return (
    <Frame n={n} replay={replay} gap={10}>
      <span className="eyebrow" style={rise(go, 0)}>Como una casa con hipoteca</span>
      <div className="dz-ways vz-house">
        <div style={rise(go, 0.3)}>
          <small>La casa</small>
          <b className="num" style={ACC}>400</b>
          <span>el EV: la empresa entera</span>
        </div>
        <div className="bad" style={rise(go, 0.9)}>
          <small>Hipoteca</small>
          <b className="num">−120</b>
          <span>la deuda: es del banco</span>
        </div>
      </div>
      <div className="num" style={{ ...BIG(22), ...rise(go, 1.6) }}>400 − 120 + 20 <span className="muted">=</span> <span style={GOOD}>300</span></div>
      <span style={{ ...NOTE, ...fade(go, 2.2) }}>los 20 ahorrados son tuyos: la caja suma</span>
    </Frame>
  );
}

function EvpatRule() {
  const { go, replay, n } = useReplay(200);
  return (
    <Frame n={n} replay={replay} gap={8}>
      <span className="eyebrow" style={rise(go, 0)}>Ofrecen $15 · en bolsa está a $12</span>
      <div className="dz-meta">
        <div className="hrow"><span className="hlab">bolsa</span><div className="htrack"><i style={grow(go, 12 / 16, 0.3)} /></div><span className="hval num" style={fade(go, 0.6)}>12</span></div>
        <div className="hrow"><span className="hlab">oferta</span><div className="htrack"><i className="good" style={grow(go, 15 / 16, 0.9)} /></div><span className="hval num" style={{ ...GOOD, ...fade(go, 1.2) }}>15</span></div>
      </div>
      <Ledger go={go} start={1.5} rows={[
        { k: "diferencia", v: "15 − 12 = 3" },
        { k: "prima", v: "3 ÷ 12 = 25%", tone: "acc" },
      ]} />
      <span style={{ ...NOTE, ...BAD, ...fade(go, 2.9) }}>la deuda resta y la caja suma, no al revés</span>
    </Frame>
  );
}

export const VALORAR_VISUALS: Record<string, () => ReactElement> = {
  "payback-hook": PaybackHook,
  "payback-why": PaybackWhy,
  "payback-rule": PaybackRule,
  "presente-hook": PresenteHook,
  "presente-why": PresenteWhy,
  "presente-rule": PresenteRule,
  "evpat-hook": EvpatHook,
  "evpat-why": EvpatWhy,
  "evpat-rule": EvpatRule,
};
