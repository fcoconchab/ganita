// Visuales animados de Márgenes y decisiones (hito 3b·3): total desde un %, ¿cumple la meta?, margen de una mezcla,
// elasticidad y descuentos, y valor esperado. Las cuentas que muestran se verifican en tests/decidir.test.ts.
import type { CSSProperties, ReactElement } from "react";
import { ACC, GOOD, fade, rise, useReplay } from "./kit";
import { BAD, Frame, Ledger, NOTE, grow } from "./visualsChile";

const NOTE_ACC: CSSProperties = { ...NOTE, color: "var(--accent)" };
const BIG = (size = 24): CSSProperties => ({ fontSize: size, display: "flex", gap: 8, alignItems: "baseline", flexWrap: "wrap", justifyContent: "center" });

/** Las cuentas de los visuales, para el test. */
export const DZ = {
  tot: { pct: 35, part: 42, one: 1.2, total: 120 },
  meta: { base: 840, m: 12, inc: 100.8, target: 940.8, actual: 950 },
  mix: { shares: [70, 30], margins: [30, 10], total: 24, simple: 20 },
  mix3: { shares: [50, 30, 20], margins: [40, 20, 10], total: 28 },
  elast: { m: 50, d: 10, units: 125, profit: 5000 },
  ve: { p1: 60, p2: 50, q: 30, prize: 800, value: 240 },
};

/** 100 casillas: las primeras `a` en un tono y las `b` siguientes en otro. */
function Hundred({ go, a, b = 0, toneA = "acc", toneB = "good", d = 0.2 }: { go: boolean; a: number; b?: number; toneA?: string; toneB?: string; d?: number }) {
  return (
    <div className="dz-hundred">
      {Array.from({ length: 100 }, (_, k) => (
        <i key={k} className={k < a ? toneA : k < a + b ? toneB : ""} style={{ opacity: go ? 1 : 0, transition: `opacity .25s ${d + (k < a + b ? k * 0.012 : 0.4)}s` }} />
      ))}
    </div>
  );
}

// ---------------------------------------------------------------- total desde un %

function TotHook() {
  const { go, replay, n } = useReplay(250);
  return (
    <Frame n={n} replay={replay} gap={10}>
      <span className="eyebrow" style={rise(go, 0)}>35 de cada 100 son 42</span>
      <Hundred go={go} a={35} />
      <Ledger go={go} start={1.2} rows={[
        { k: "el 1%", v: "42 ÷ 35 = 1,2", tone: "acc" },
        { k: "el 100%", v: "1,2 × 100 = 120" },
      ]} end={{ v: "120", note: "el total" }} />
    </Frame>
  );
}

function TotWhy() {
  const { go, replay, n } = useReplay(250);
  return (
    <Frame n={n} replay={replay} gap={10}>
      <span className="eyebrow" style={rise(go, 0)}>Una parte, después las 100</span>
      <div className="dz-bars">
        <div className="hrow"><span className="hlab num">35</span><div className="htrack"><i className="acc" style={grow(go, 0.35, 0.3)} /></div><span className="hval num" style={fade(go, 0.8)}>42</span></div>
        <div className="hrow"><span className="hlab num">1</span><div className="htrack"><i className="acc" style={grow(go, 0.012, 1.1)} /></div><span className="hval num" style={{ ...ACC, ...fade(go, 1.4) }}>1,2</span></div>
        <div className="hrow"><span className="hlab num">100</span><div className="htrack"><i className="good" style={grow(go, 1, 1.8)} /></div><span className="hval num" style={{ ...GOOD, ...fade(go, 2.4) }}>120</span></div>
      </div>
      <span style={{ ...NOTE, ...fade(go, 2.8) }}>partes de 100 → lo que valen</span>
    </Frame>
  );
}

function TotRule() {
  const { go, replay, n } = useReplay(200);
  const rows: [string, string][] = [["÷ 10%", "× 10"], ["÷ 20%", "× 5"], ["÷ 25%", "× 4"], ["÷ 40%", "× 2,5"], ["÷ 50%", "× 2"]];
  return (
    <Frame n={n} replay={replay} gap={10}>
      <span className="eyebrow" style={rise(go, 0)}>Dividir por un % fácil es multiplicar</span>
      <div className="dz-inv num">
        {rows.map(([a, b], k) => (
          <span key={a} className={k === 2 ? "key" : ""} style={rise(go, 0.3 + k * 0.18)}><b>{a}</b><i>=</i><b>{b}</b></span>
        ))}
      </div>
      <div className="num" style={{ ...BIG(22), ...rise(go, 1.6) }}>25% son 42 <span className="muted">→</span> 42 × 4 <span className="muted">=</span> <span style={GOOD}>168</span></div>
    </Frame>
  );
}

// ---------------------------------------------------------------- ¿cumple la meta?

/** Escala de las barras de la meta: 1.000 = ancho completo. */
const M_SCALE = 1000;

function MetaHook() {
  const { go, replay, n } = useReplay(250);
  const { base, target, actual } = DZ.meta;
  return (
    <Frame n={n} replay={replay} gap={10}>
      <span className="eyebrow" style={rise(go, 0)}>Ventas 840 → 950 · meta +12%</span>
      <div className="dz-meta">
        <div className="hrow"><span className="hlab">antes</span><div className="htrack"><i style={grow(go, base / M_SCALE, 0.3)} /></div><span className="hval num" style={fade(go, 0.6)}>840</span></div>
        <div className="hrow"><span className="hlab">meta</span><div className="htrack dz-dash"><i className="acc" style={grow(go, target / M_SCALE, 1.2)} /></div><span className="hval num" style={{ ...ACC, ...fade(go, 1.6) }}>940,8</span></div>
        <div className="hrow"><span className="hlab">llegó</span><div className="htrack"><i className="good" style={grow(go, actual / M_SCALE, 2.2)} /></div><span className="hval num" style={{ ...GOOD, ...fade(go, 2.6) }}>950</span></div>
      </div>
      <div className="num" style={{ ...BIG(20), ...rise(go, 1.0) }}>12% de 840 <span className="muted">=</span> <span style={ACC}>100,8</span></div>
      <span style={{ ...NOTE_ACC, color: "var(--good)", ...fade(go, 3.0) }}>950 está sobre 940,8: cumple</span>
    </Frame>
  );
}

function MetaWhy() {
  const { go, replay, n } = useReplay(250);
  return (
    <Frame n={n} replay={replay} gap={10}>
      <span className="eyebrow" style={rise(go, 0)}>Dos caminos a la misma pregunta</span>
      <div className="dz-ways">
        <div className="bad" style={rise(go, 0.3)}>
          <small>Dividir</small>
          <b className="num">110 ÷ 840</b>
          <span>división con decimales</span>
        </div>
        <div className="good" style={rise(go, 0.9)}>
          <small>Multiplicar</small>
          <b className="num">12% de 840</b>
          <span>10% y 1%, que ya sabes</span>
        </div>
      </div>
      <span style={{ ...NOTE, ...fade(go, 1.6) }}>la pregunta es si cumple, no cuánto creció</span>
    </Frame>
  );
}

function MetaRule() {
  const { go, replay, n } = useReplay(200);
  return (
    <Frame n={n} replay={replay} gap={8}>
      <span className="eyebrow" style={rise(go, 0)}>Ventas 2.400 · margen exigido 15%</span>
      <Ledger go={go} rows={[
        { k: "10%", v: "240" },
        { k: "5%", v: "la mitad: 120" },
        { k: "meta", v: "240 + 120 = 360", tone: "acc" },
      ]} end={{ v: "380 ≥ 360", note: "utilidad real: cumple" }} />
    </Frame>
  );
}

// ---------------------------------------------------------------- margen de una mezcla

/** Mezcla como áreas: el ancho es el peso en ventas y la altura, el margen. El total es la altura pareja. */
function MixArea({ go, shares, margins, total, simple, d = 0.3 }: { go: boolean; shares: number[]; margins: number[]; total: number; simple?: number; d?: number }) {
  const max = 45;
  const at = (v: number): CSSProperties => ({ bottom: `${(v / max) * 100}%` });
  return (
    <div className="dz-mix">
      <div className="dz-mix-area">
        {shares.map((s, k) => (
          <i key={k} className={k === 0 ? "acc" : ""} style={{ width: `${s}%`, height: go ? `${(margins[k] / max) * 100}%` : "0%", transition: `height .6s var(--ease) ${d + k * 0.3}s` }}>
            <b className="num" style={fade(go, d + 0.5 + k * 0.3)}>{margins[k]}%</b>
          </i>
        ))}
        {simple !== undefined && <span className="dz-mix-line bad" style={{ ...at(simple), ...fade(go, d + 1.4) }} />}
        <span className="dz-mix-line good" style={{ ...at(total), ...fade(go, d + 2.0) }} />
      </div>
      <div className="dz-mix-labels">
        {shares.map((s, k) => <small key={k} style={{ width: `${s}%`, ...fade(go, d + 0.2 + k * 0.3) }}>{s}%</small>)}
      </div>
      <div className="dz-mix-key">
        <span className="good" style={fade(go, d + 2.0)}><i />mezcla {total}%</span>
        {simple !== undefined && <span className="bad" style={fade(go, d + 1.4)}><i />promedio simple {simple}%</span>}
      </div>
    </div>
  );
}

function MezclaHook() {
  const { go, replay, n } = useReplay(250);
  const { shares, margins, total, simple } = DZ.mix;
  return (
    <Frame n={n} replay={replay} gap={10}>
      <span className="eyebrow" style={rise(go, 0)}>Ropa y accesorios</span>
      <MixArea go={go} shares={shares} margins={margins} total={total} simple={simple} />
      <div className="num" style={{ ...BIG(22), ...rise(go, 2.6) }}>10 + 70% de 20 <span className="muted">=</span> <span style={GOOD}>24%</span></div>
    </Frame>
  );
}

function MezclaWhy() {
  const { go, replay, n } = useReplay(250);
  return (
    <Frame n={n} replay={replay} gap={8}>
      <span className="eyebrow" style={rise(go, 0)}>De cada $100 en ventas</span>
      <Ledger go={go} rows={[
        { k: "70 al 30%", v: "70 × 0,3 = 21", tone: "acc" },
        { k: "30 al 10%", v: "30 × 0,1 = 3" },
      ]} end={{ v: "24 de cada 100", note: "= 24%" }} />
      <span style={{ ...NOTE, ...fade(go, 2.0) }}>todo gana 10; el 70% gana 20 puntos más</span>
    </Frame>
  );
}

function MezclaRule() {
  const { go, replay, n } = useReplay(200);
  const { shares, margins, total } = DZ.mix3;
  return (
    <Frame n={n} replay={replay} gap={10}>
      <span className="eyebrow" style={rise(go, 0)}>Tres líneas: peso × margen</span>
      <MixArea go={go} shares={shares} margins={margins} total={total} />
      <div className="fz-chips num" style={rise(go, 2.4)}>
        <span>50% × 40 = 20</span><span>30% × 20 = 6</span><span>20% × 10 = 2</span>
      </div>
    </Frame>
  );
}

// ---------------------------------------------------------------- elasticidad y descuentos

function PriceBar({ go, price, cost, d, label }: { go: boolean; price: number; cost: number; d: number; label: string }) {
  return (
    <div className="dz-price">
      <small style={fade(go, d)}>{label}</small>
      <div className="fz-price num" style={{ width: `${price}%` }}>
        <div className="cost" style={grow(go, cost / price, d + 0.1)}><b>{cost}</b><small>costo</small></div>
        <div className="margin" style={grow(go, (price - cost) / price, d + 0.5)}><b>{price - cost}</b><small>margen</small></div>
      </div>
    </div>
  );
}

function ElastHook() {
  const { go, replay, n } = useReplay(250);
  return (
    <Frame n={n} replay={replay} gap={10}>
      <span className="eyebrow" style={rise(go, 0)}>De cada $100 · descuento 10%</span>
      <PriceBar go={go} price={100} cost={50} d={0.3} label="hoy" />
      <PriceBar go={go} price={90} cost={50} d={1.1} label="con descuento" />
      <div className="num" style={{ ...BIG(22), ...rise(go, 2.0) }}>10 ÷ 40 <span className="muted">=</span> 0,25 <span style={GOOD}>+25% de volumen</span></div>
    </Frame>
  );
}

function ElastWhy() {
  const { go, replay, n } = useReplay(250);
  // 1,2 px por unidad de ancho y 2 px por peso de alto: las dos áreas miden lo mismo.
  const box = (units: number, margin: number, d: number): CSSProperties => ({ width: go ? `${units * 1.2}px` : "0px", height: `${margin * 2}px`, transition: `width .6s var(--ease) ${d}s` });
  return (
    <Frame n={n} replay={replay} gap={10}>
      <span className="eyebrow" style={rise(go, 0)}>Misma utilidad, misma área</span>
      <div className="dz-areas num">
        <div><i className="acc" style={box(100, 50, 0.3)} /><span style={fade(go, 0.8)}>100 × 50 = 5.000</span></div>
        <div><i className="good" style={box(125, 40, 1.1)} /><span style={fade(go, 1.6)}>125 × 40 = 5.000</span></div>
      </div>
      <span style={{ ...NOTE, ...fade(go, 2.1) }}>ancho: unidades · alto: lo que deja cada una</span>
    </Frame>
  );
}

function ElastRule() {
  const { go, replay, n } = useReplay(200);
  return (
    <Frame n={n} replay={replay} gap={8}>
      <span className="eyebrow" style={rise(go, 0)}>Precio +10% · elasticidad −1,5</span>
      <Ledger go={go} rows={[
        { k: "volumen", v: "−1,5 × 10% = −15%", tone: "bad" },
        { k: "ingreso", v: "1,1 × 0,85 = 0,935" },
      ]} end={{ v: "93,5", note: "por cada $100: baja 6,5%" }} />
      <span style={{ ...NOTE, ...fade(go, 2.0) }}>entre 0 y −1, subir el precio sube el ingreso</span>
    </Frame>
  );
}

// ---------------------------------------------------------------- valor esperado

function VeHook() {
  const { go, replay, n } = useReplay(250);
  const step = (label: string, v: string, d: number, tone?: CSSProperties) => (
    <div className="dz-node" style={rise(go, d)}><small>{label}</small><b className="num" style={tone}>{v}</b></div>
  );
  return (
    <Frame n={n} replay={replay} gap={10}>
      <span className="eyebrow" style={rise(go, 0)}>Licitación de $800 millones</span>
      <div className="dz-chain">
        {step("llegar a la final", "60%", 0.3)}
        <span className="dz-and" style={fade(go, 0.7)}>×</span>
        {step("ganarla", "50%", 0.9)}
      </div>
      <div className="dz-chain">
        <span className="dz-and" style={fade(go, 1.3)}>=</span>
        {step("pasan las dos", "30%", 1.5, ACC)}
      </div>
      <div className="num" style={{ ...BIG(22), ...rise(go, 2.1) }}>30% de 800 <span className="muted">=</span> <span style={GOOD}>240</span></div>
      <span style={{ ...NOTE, ...fade(go, 2.6) }}>lo que vale hoy, en millones</span>
    </Frame>
  );
}

function VeWhy() {
  const { go, replay, n } = useReplay(250);
  return (
    <Frame n={n} replay={replay} gap={10}>
      <span className="eyebrow" style={rise(go, 0)}>100 licitaciones iguales</span>
      <Hundred go={go} a={30} b={30} toneA="good" toneB="acc" />
      <div className="dz-legend" style={fade(go, 1.6)}>
        <span><i className="good" />ganas: 30</span><span><i className="acc" />final y pierdes: 30</span><span><i />no llegas: 40</span>
      </div>
      <div className="num" style={{ ...BIG(20), ...rise(go, 2.0) }}>30 × 800 ÷ 100 <span className="muted">=</span> <span style={GOOD}>240</span></div>
    </Frame>
  );
}

function VeRule() {
  const { go, replay, n } = useReplay(200);
  return (
    <Frame n={n} replay={replay} gap={8}>
      <span className="eyebrow" style={rise(go, 0)}>Dos escenarios: “o” suma</span>
      <div className="dz-bars">
        <div className="hrow"><span className="hlab num">70%</span><div className="htrack"><i className="acc" style={grow(go, 300 / 320, 0.3)} /></div><span className="hval num" style={fade(go, 0.7)}>300</span></div>
        <div className="hrow"><span className="hlab num">30%</span><div className="htrack"><i style={grow(go, 100 / 320, 0.6)} /></div><span className="hval num" style={fade(go, 1.0)}>100</span></div>
      </div>
      <Ledger go={go} start={1.3} rows={[
        { v: "70% × 300 = 210", tone: "acc" },
        { v: "30% × 100 = 30" },
      ]} end={{ v: "240", note: "valor esperado" }} />
      <span style={{ ...NOTE, ...BAD, ...fade(go, 3.0) }}>si intentarlo cuesta, réstalo al final</span>
    </Frame>
  );
}

export const DECIDIR_VISUALS: Record<string, () => ReactElement> = {
  "tot-hook": TotHook,
  "tot-why": TotWhy,
  "tot-rule": TotRule,
  "meta-hook": MetaHook,
  "meta-why": MetaWhy,
  "meta-rule": MetaRule,
  "mezcla-hook": MezclaHook,
  "mezcla-why": MezclaWhy,
  "mezcla-rule": MezclaRule,
  "elast-hook": ElastHook,
  "elast-why": ElastWhy,
  "elast-rule": ElastRule,
  "ve-hook": VeHook,
  "ve-why": VeWhy,
  "ve-rule": VeRule,
};
