// Visuales animados de Mundo real · Chile (hito 3): IVA, propina, UF, dólar y tasas.
// Usan los valores del 16-12-2026 (UF $41.558,04 y dólar $1.023,86), los mismos de los textos.
// Todas las cuentas están verificadas en tests/chile.test.ts.
import type { CSSProperties, ReactElement, ReactNode } from "react";
import { ACC, GOOD, Replay, fade, rise, useReplay } from "./kit";

const COL = { display: "flex", flexDirection: "column", alignItems: "center" } as const;
export const NOTE: CSSProperties = { fontFamily: "var(--body)", fontSize: 13, fontWeight: 700, color: "var(--ink-3)", whiteSpace: "nowrap" };
const NOTE_ACC: CSSProperties = { ...NOTE, color: "var(--accent)" };
export const BAD: CSSProperties = { color: "var(--bad)" };

/** Barra que crece desde la izquierda hasta `w` (fracción del ancho). */
export const grow = (go: boolean, w: number, d: number): CSSProperties => ({
  width: go ? `${w * 100}%` : "0%", transition: `width .7s var(--ease) ${d}s`,
});

type Tone = "acc" | "good" | "bad" | "muted";
const TONE: Record<Tone, CSSProperties> = { acc: ACC, good: GOOD, bad: BAD, muted: { color: "var(--ink-3)" } };

interface Row {
  /** nota a la izquierda: "20%", "sobran" */
  k?: string;
  v: ReactNode;
  tone?: Tone;
}

/** Cuentas que aparecen una por una, con una nota a la izquierda, y el resultado grande al final. */
export function Ledger({ rows, go, start = 0.3, gap = 0.6, end }: { rows: Row[]; go: boolean; start?: number; gap?: number; end?: { v: ReactNode; note?: string } }) {
  return (
    <div className="cl-ledger num">
      {rows.map((r, k) => (
        <div key={k} className="cl-lrow" style={rise(go, start + k * gap)}>
          <span className="cl-lk">{r.k ?? ""}</span>
          <span className="cl-lv" style={r.tone ? TONE[r.tone] : undefined}>{r.v}</span>
        </div>
      ))}
      {end && (
        <div className="cl-end" style={rise(go, start + rows.length * gap + 0.2)}>
          <b style={GOOD}>{end.v}</b>
          {end.note && <span style={NOTE}>{end.note}</span>}
        </div>
      )}
    </div>
  );
}

export function Frame({ n, replay, children, gap = 12 }: { n: number; replay: () => void; children: ReactNode; gap?: number }) {
  return (
    <>
      <div key={n} style={{ ...COL, gap, width: "100%" }}>{children}</div>
      <Replay onClick={replay} />
    </>
  );
}

// ---------------------------------------------------------------- agregar IVA

/** Neto como barra de 100; el 20% crece al lado; el 1% se corta del final. Escala: 120 = ancho completo. */
function IvaBar({ go, neto, v20, v1, total }: { go: boolean; neto: string; v20: string; v1: string; total: string }) {
  return (
    <div className="cl-iva">
      <div className="cl-track">
        <i className="cl-neto" style={grow(go, 100 / 120, 0.1)} />
        <i className="cl-plus" style={grow(go, 20 / 120, 0.9)} />
        <i className="cl-cut" style={{ left: `${(119 / 120) * 100}%`, ...fade(go, 1.8) }} />
      </div>
      <div className="cl-iva-labels num">
        <span style={rise(go, 0.4)}><small>neto</small>{neto}</span>
        <span style={rise(go, 1.2)}><small style={ACC}>+ 20%</small>{v20}</span>
        <span style={rise(go, 2.0)}><small style={BAD}>− 1%</small>{v1}</span>
      </div>
      <div className="cl-total num" style={rise(go, 2.7)}>{total}</div>
    </div>
  );
}

function IvaHook() {
  const { go, replay, n } = useReplay(250);
  return (
    <Frame n={n} replay={replay}>
      <span className="eyebrow" style={rise(go, 0)}>$50.000 + IVA</span>
      <IvaBar go={go} neto="50.000" v20="10.000" v1="500" total="59.500" />
    </Frame>
  );
}

/** 120 casillas: 100 del neto, 20 del 20% y una que se quita: quedan 119. */
function IvaWhy() {
  const { go, replay, n } = useReplay(250);
  const cells = Array.from({ length: 120 }, (_, k) => ({ col: k % 12, row: Math.floor(k / 12) }));
  return (
    <Frame n={n} replay={replay}>
      <div className="cl-grid120">
        {cells.map(({ col, row }, k) => {
          const plus = col >= 10;
          const cut = row === 9 && col === 11;
          const d = plus ? 0.9 + row * 0.05 : row * 0.04;
          return <i key={k} className={cut ? "cut" : plus ? "plus" : ""} style={{ ...fade(go, cut ? 1.9 : d) }} />;
        })}
      </div>
      <div className="num" style={{ fontSize: 26, display: "flex", gap: 8, alignItems: "baseline", ...rise(go, 2.2) }}>
        <span>100</span><span style={ACC}>+ 20</span><span style={BAD}>− 1</span><span className="muted">=</span><span style={GOOD}>119</span>
      </div>
    </Frame>
  );
}

function IvaRule() {
  const { go, replay, n } = useReplay(200);
  return (
    <Frame n={n} replay={replay} gap={8}>
      <span className="eyebrow" style={rise(go, 0)}>Neto $37.800</span>
      <Ledger go={go} rows={[
        { k: "20%", v: "37.800 ÷ 5 = 7.560", tone: "acc" },
        { k: "1%", v: "corre la coma: 378", tone: "bad" },
        { k: "total", v: "37.800 + 7.560 − 378" },
      ]} end={{ v: "44.982" }} />
    </Frame>
  );
}

// ---------------------------------------------------------------- sacar el IVA

/** Una barra de 119 partes: 100 de neto y 19 de IVA. */
function Bar119({ go, d = 0, left, right, drop = false }: { go: boolean; d?: number; left: ReactNode; right: ReactNode; drop?: boolean }) {
  return (
    <div className="cl-119">
      <div className="cl-track">
        <i className="cl-neto" style={grow(go, 100 / 119, d)} />
        <i className="cl-plus" style={{ ...grow(go, 19 / 119, d + 0.6), ...(drop && go ? { opacity: 0.18, transition: `width .7s var(--ease) ${d + 0.6}s, opacity .5s ${d + 2.4}s` } : {}) }} />
      </div>
      <div className="row between num" style={{ fontSize: 15 }}>
        <span style={fade(go, d + 0.4)}>{left}</span>
        <span style={{ ...ACC, ...fade(go, d + 1.0) }}>{right}</span>
      </div>
    </div>
  );
}

function SinivaHook() {
  const { go, replay, n } = useReplay(250);
  return (
    <Frame n={n} replay={replay}>
      <span className="eyebrow" style={rise(go, 0)}>$35.700 con IVA</span>
      <div className="num" style={{ fontSize: 26, ...rise(go, 0.3) }}>35.700 <span className="muted">=</span> 300 × 119</div>
      <Bar119 go={go} d={0.8} left="neto: 300 × 100" right="IVA: 300 × 19" drop />
      <div className="num" style={{ fontSize: 44, ...GOOD, ...rise(go, 3.0) }}>30.000</div>
    </Frame>
  );
}

/** 19 de 119 ≈ 16%. Restar el 19% del total corta de más. Barras en escala de 44.000 a 60.000 para que se vea la diferencia. */
function SinivaWhy() {
  const { go, replay, n } = useReplay(250);
  const w = (v: number) => (v - 44000) / 16000;
  const rows = [
    { k: "total", v: 59500, label: "59.500", tone: { color: "var(--ink-2)" } as CSSProperties, cls: "" },
    { k: "− 19%", v: 48195, label: "48.195", tone: BAD, cls: "bad" },
    { k: "− 16%", v: 49980, label: "49.980", tone: GOOD, cls: "good" },
  ];
  return (
    <Frame n={n} replay={replay}>
      <Bar119 go={go} left="100 de neto" right="19 de 119 ≈ 16%" />
      <div style={{ display: "flex", flexDirection: "column", gap: 8, width: "100%" }}>
        {rows.map((r, j) => (
          <div key={r.k} className="hrow cl-cmp" style={{ gridTemplateColumns: "52px 1fr 64px" }}>
            <span className="hlab" style={{ fontFamily: "var(--body)", fontSize: 12.5, fontWeight: 800, ...r.tone }}>{r.k}</span>
            <div className="htrack"><i className={r.cls} style={grow(go, w(r.v), 1.3 + j * 0.6)} /></div>
            <span className="hval num" style={{ ...r.tone, ...fade(go, 1.7 + j * 0.6) }}>{r.label}</span>
          </div>
        ))}
        <span style={{ ...NOTE, textAlign: "center", ...fade(go, 3.2) }}>El neto exacto es 50.000: el 19% quita de más</span>
      </div>
    </Frame>
  );
}

function SinivaRule() {
  const { go, replay, n } = useReplay(200);
  return (
    <Frame n={n} replay={replay} gap={8}>
      <span className="eyebrow" style={rise(go, 0)}>16% de $59.500</span>
      <Ledger go={go} gap={0.5} rows={[
        { k: "10%", v: "5.950", tone: "acc" },
        { k: "5%", v: "2.975", tone: "acc" },
        { k: "1%", v: "595", tone: "acc" },
        { k: "16%", v: "9.520" },
        { k: "neto", v: "59.500 − 9.520" },
      ]} end={{ v: "49.980", note: "exacto 50.000" }} />
    </Frame>
  );
}

// ---------------------------------------------------------------- propina y cuenta dividida

function People({ go, d, n, each }: { go: boolean; d: number; n: number; each: string }) {
  return (
    <div className="cl-people num">
      {Array.from({ length: n }, (_, k) => (
        <span key={k} style={rise(go, d + k * 0.15)}><i />{each}</span>
      ))}
    </div>
  );
}

function PropinaHook() {
  const { go, replay, n } = useReplay(250);
  return (
    <Frame n={n} replay={replay} gap={10}>
      <div className="cl-receipt num">
        <div style={rise(go, 0.1)}><span>Consumo</span><b>84.000</b></div>
        <div style={rise(go, 0.7)}><span style={ACC}>Propina 10%</span><b style={ACC}>8.400</b></div>
        <div className="sum" style={rise(go, 1.3)}><span>Total</span><b>92.400</b></div>
      </div>
      <span style={{ ...NOTE_ACC, ...fade(go, 1.9) }}>÷ 4</span>
      <People go={go} d={2.2} n={4} each="23.100" />
    </Frame>
  );
}

/** El cuadrado que conmuta: + 10% y ÷ 4 en cualquier orden llegan a 23.100. */
function PropinaWhy() {
  const { go, replay, n } = useReplay(250);
  return (
    <Frame n={n} replay={replay}>
      <div className="cl-square num">
        <b style={rise(go, 0)}>84.000</b>
        <span className="h" style={fade(go, 0.5)}>+ 10% →</span>
        <b style={rise(go, 0.8)}>92.400</b>
        <span className="v" style={fade(go, 1.6)}>÷ 4 ↓</span>
        <span />
        <span className="v" style={fade(go, 1.2)}>÷ 4 ↓</span>
        <b style={rise(go, 1.9)}>21.000</b>
        <span className="h" style={fade(go, 2.3)}>+ 10% →</span>
        <b style={{ ...GOOD, ...rise(go, 2.6) }}>23.100</b>
      </div>
      <span style={{ ...NOTE, ...fade(go, 3.0) }}>Mismo resultado: elige el camino de números chicos</span>
    </Frame>
  );
}

function PropinaRule() {
  const { go, replay, n } = useReplay(200);
  return (
    <Frame n={n} replay={replay} gap={8}>
      <span className="eyebrow" style={rise(go, 0)}>$206.140 entre 6</span>
      <Ledger go={go} rows={[
        { k: "cabe", v: "6 × 34.000 = 204.000" },
        { k: "sobran", v: "2.140 ÷ 6 ≈ 357", tone: "acc" },
      ]} end={{ v: "≈ 34.357", note: "en la mesa: 34.400" }} />
    </Frame>
  );
}

// ---------------------------------------------------------------- UF

/** UF del SII, diciembre de 2026, días 1 a 31. */
export const UF_DIC_2026 = [
  41446.78, 41453.67, 41460.56, 41467.45, 41474.35, 41481.24, 41488.14, 41495.04, 41501.94, 41509.95, 41517.96,
  41525.97, 41533.99, 41542.0, 41550.02, 41558.04, 41566.06, 41574.08, 41582.1, 41590.13, 41598.15, 41606.18,
  41614.21, 41622.24, 41630.28, 41638.31, 41646.35, 41654.38, 41662.42, 41670.46, 41678.5,
];

/** Recta de 41.500 a 41.700: la UF en 41.558 y el ancla en 41.600. */
function UfLine({ go, d = 0 }: { go: boolean; d?: number }) {
  const x = (v: number) => 20 + ((v - 41500) / 200) * 280;
  return (
    <svg className="cl-line" viewBox="0 0 320 64" style={fade(go, d)}>
      <line x1="20" y1="34" x2="300" y2="34" />
      {[41500, 41600, 41700].map((v) => (
        <g key={v}><line x1={x(v)} y1="28" x2={x(v)} y2="40" /><text x={x(v)} y="58" textAnchor="middle">{v === 41600 ? "41.600" : v === 41500 ? "41.500" : "41.700"}</text></g>
      ))}
      <circle cx={x(41558.04)} cy="34" r="6" className="dot" />
      <text x={x(41558.04)} y="16" textAnchor="middle" className="lab">UF 41.558</text>
      <path d={`M${x(41558.04) + 9} 34 L${x(41600) - 4} 34`} className="arrow" style={{ strokeDasharray: 40, strokeDashoffset: go ? 0 : 40, transition: `stroke-dashoffset .6s ${d + 0.6}s` }} />
    </svg>
  );
}

function UfHook() {
  const { go, replay, n } = useReplay(250);
  return (
    <Frame n={n} replay={replay} gap={6}>
      <span className="eyebrow" style={rise(go, 0)}>35 UF en pesos</span>
      <UfLine go={go} d={0.2} />
      <Ledger go={go} start={1.4} rows={[
        { k: "ancla", v: "41.600 = 40.000 + 1.600", tone: "acc" },
        { v: "35 × 40.000 = 1.400.000" },
        { v: "35 × 1.600 = 56.000" },
      ]} end={{ v: "≈ 1.456.000", note: "exacto 1.454.531" }} />
    </Frame>
  );
}

/** La UF de diciembre sube unos 8 pesos al día: el ancla de 41.600 sirve semanas. */
function UfWhy() {
  const { go, replay, n } = useReplay(250);
  const lo = 41440, hi = 41690;
  const x = (k: number) => 20 + (k / 30) * 280;
  const y = (v: number) => 90 - ((v - lo) / (hi - lo)) * 76;
  const path = UF_DIC_2026.map((v, k) => `${k ? "L" : "M"}${x(k).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
  return (
    <Frame n={n} replay={replay} gap={6}>
      <span className="eyebrow" style={rise(go, 0)}>UF de diciembre de 2026</span>
      <svg className="cl-spark" viewBox="0 0 320 110">
        <line x1="20" x2="300" y1={y(41600)} y2={y(41600)} className="anchor" style={fade(go, 1.6)} />
        <text x="300" y={y(41600) - 6} textAnchor="end" className="lab acc" style={fade(go, 1.6)}>ancla 41.600</text>
        <path d={path} className="curve" style={{ strokeDasharray: 400, strokeDashoffset: go ? 0 : 400, transition: "stroke-dashoffset 1.4s var(--ease) .2s" }} />
        <circle cx={x(15)} cy={y(41558.04)} r="5" className="dot" style={fade(go, 1.3)} />
        <text x={x(15)} y={y(41558.04) + 18} textAnchor="middle" className="lab" style={fade(go, 1.3)}>16 dic · 41.558</text>
        <text x="20" y="106" className="lab">1 dic · 41.447</text>
        <text x="300" y="106" textAnchor="end" className="lab">31 dic · 41.679</text>
      </svg>
      <span style={{ ...NOTE_ACC, ...fade(go, 2.2) }}>+ 8 pesos al día · el ancla mueve el resultado 0,1%</span>
    </Frame>
  );
}

/** ¿Cuántas veces cabe 41.600 en 2.500.000? 60 veces y sobran 4.000. */
function UfRule() {
  const { go, replay, n } = useReplay(250);
  return (
    <Frame n={n} replay={replay} gap={8}>
      <span className="eyebrow" style={rise(go, 0)}>$2.500.000 en UF</span>
      <div className="cl-fill">
        <div className="cl-track">
          <i className="cl-neto blocks" style={grow(go, 2496000 / 2500000, 0.3)} />
          <i className="cl-plus" style={{ ...grow(go, 4000 / 2500000 + 0.012, 1.3) }} />
        </div>
        <div className="row between num" style={{ fontSize: 14 }}>
          <span style={fade(go, 0.8)}>60 UF de 41.600</span>
          <span style={{ ...ACC, ...fade(go, 1.6) }}>sobran 4.000</span>
        </div>
      </div>
      <Ledger go={go} start={1.8} rows={[
        { v: "41.600 × 60 = 2.496.000" },
        { k: "sobran", v: "4.000 ≈ 0,1 UF", tone: "acc" },
      ]} end={{ v: "≈ 60,1 UF", note: "exacto 60,16" }} />
    </Frame>
  );
}

// ---------------------------------------------------------------- dólar

function DolarHook() {
  const { go, replay, n } = useReplay(250);
  return (
    <Frame n={n} replay={replay} gap={8}>
      <span className="eyebrow" style={rise(go, 0)}>US$ 1.200 en pesos</span>
      <div className="num" style={{ fontSize: 24, ...rise(go, 0.3) }}>1.023,86 <span className="muted">≈</span> <span style={ACC}>1.000 + 25</span></div>
      <Ledger go={go} start={1.0} rows={[
        { k: "× 1.000", v: "1.200.000" },
        { k: "× 25", v: "1.200 × 25 = 30.000", tone: "acc" },
      ]} end={{ v: "≈ 1.230.000", note: "exacto 1.228.632" }} />
    </Frame>
  );
}

/** 1.025 = 1.000 y un 2,5%: al multiplicar se suma, al dividir se resta. */
function DolarWhy() {
  const { go, replay, n } = useReplay(250);
  return (
    <Frame n={n} replay={replay}>
      <div className="cl-iva">
        <div className="cl-track">
          <i className="cl-neto" style={grow(go, 1000 / 1100, 0.1)} />
          <i className="cl-plus" style={grow(go, 25 / 1100 + 0.01, 0.9)} />
        </div>
        <div className="row between num" style={{ fontSize: 15 }}>
          <span style={fade(go, 0.5)}>1.000</span>
          <span style={{ ...ACC, ...fade(go, 1.2) }}>+ 25 = 2,5%</span>
        </div>
      </div>
      <div className="cl-two num">
        <div style={rise(go, 1.6)}><small>dólares → pesos</small><b>× 1.000</b><b style={ACC}>+ 2,5%</b></div>
        <div style={rise(go, 2.2)}><small>pesos → dólares</small><b>÷ 1.000</b><b style={ACC}>− 2,5%</b></div>
      </div>
      <span style={{ ...NOTE, ...fade(go, 2.8) }}>Restar en vez de dividir se mueve menos de 0,1%</span>
    </Frame>
  );
}

function DolarRule() {
  const { go, replay, n } = useReplay(200);
  return (
    <Frame n={n} replay={replay} gap={8}>
      <span className="eyebrow" style={rise(go, 0)}>$500.000 en dólares</span>
      <Ledger go={go} rows={[
        { k: "÷ 1.000", v: "500" },
        { k: "− 2,5%", v: "500 − 12,5", tone: "acc" },
      ]} end={{ v: "≈ 487,5", note: "exacto 488,3" }} />
      <div className="cl-chip num" style={rise(go, 2.4)}>1 UF ≈ US$ 40,6 · 18 UF ≈ 730,8</div>
    </Frame>
  );
}

// ---------------------------------------------------------------- tasa mensual ↔ anual

/** 12 meses de 1%: la base suma 12 y arriba crece el interés sobre el interés (exagerado ×10 para que se vea). */
function TasaHook() {
  const { go, replay, n } = useReplay(250);
  const months = Array.from({ length: 12 }, (_, k) => k);
  return (
    <Frame n={n} replay={replay} gap={8}>
      <div className="cl-months">
        {months.map((k) => (
          <span key={k} style={{ ...fade(go, k * 0.08) }}>
            <i className="top" style={{ height: go ? `${k * 2.2}px` : 0, transition: `height .5s ${1.2 + k * 0.08}s` }} />
            <i className="base" />
            <small>{k + 1}</small>
          </span>
        ))}
      </div>
      <div className="num" style={{ fontSize: 24, display: "flex", gap: 8, alignItems: "baseline", ...rise(go, 2.4) }}>
        <span>12 × 1</span><span style={ACC}>+ 0,66</span><span className="muted">≈</span><span style={GOOD}>12,66%</span>
      </div>
      <span style={{ ...NOTE, ...fade(go, 2.9) }}>arriba, el interés del interés (dibujado más grande)</span>
    </Frame>
  );
}

/** El triángulo de pares: 11 + 10 + … + 1 = 66 pares de meses. */
function TasaWhy() {
  const { go, replay, n } = useReplay(250);
  let k = 0;
  return (
    <Frame n={n} replay={replay} gap={8}>
      <div className="cl-tri">
        {Array.from({ length: 11 }, (_, row) => (
          <div key={row}>
            {Array.from({ length: row + 1 }, () => {
              const d = 0.2 + k++ * 0.025;
              return <i key={k} style={fade(go, d)} />;
            })}
          </div>
        ))}
      </div>
      <div className="num" style={{ fontSize: 24, ...rise(go, 2.0) }}>12 × 11 ÷ 2 <span className="muted">=</span> <span style={ACC}>66</span> <span style={NOTE}>pares</span></div>
    </Frame>
  );
}

function TasaRule() {
  const { go, replay, n } = useReplay(200);
  return (
    <Frame n={n} replay={replay} gap={8}>
      <span className="eyebrow" style={rise(go, 0)}>Depósito al 0,4% mensual</span>
      <Ledger go={go} rows={[
        { k: "12m", v: "12 × 0,4 = 4,8" },
        { k: "m²", v: "0,4 × 0,4 = 0,16" },
        { k: "66m²", v: "66 × 0,16 ÷ 100 ≈ 0,11", tone: "acc" },
      ]} end={{ v: "≈ 4,91%", note: "exacto 4,91%" }} />
    </Frame>
  );
}

// ---------------------------------------------------------------- real y nominal

function RealHook() {
  const { go, replay, n } = useReplay(250);
  const rows = [
    { k: "tu plata", to: 108, label: "→ 108", tone: GOOD },
    { k: "precios", to: 104, label: "→ 104", tone: BAD },
  ];
  return (
    <Frame n={n} replay={replay} gap={10}>
      <div style={{ display: "flex", flexDirection: "column", gap: 10, width: "100%" }}>
        {rows.map((r, j) => (
          <div key={r.k} className="hrow" style={{ gridTemplateColumns: "96px 1fr 64px" }}>
            <span className="hlab" style={{ fontFamily: "var(--body)", fontSize: 13, fontWeight: 700 }}>{r.k} 100</span>
            <div className="htrack"><i style={{ ...grow(go, r.to / 112, j * 0.6), background: r.tone.color }} /></div>
            <span className="hval num" style={{ ...r.tone, ...fade(go, 0.5 + j * 0.6) }}>{r.label}</span>
          </div>
        ))}
      </div>
      <Ledger go={go} start={1.6} rows={[
        { v: "8 − 4 = 4" },
        { k: "− 4% de 4", v: "0,16", tone: "acc" },
      ]} end={{ v: "≈ 3,84%", note: "exacto 3,85%" }} />
    </Frame>
  );
}

function RealWhy() {
  const { go, replay, n } = useReplay(250);
  return (
    <Frame n={n} replay={replay} gap={10}>
      <span className="eyebrow" style={rise(go, 0)}>Lo que compras mañana</span>
      <div className="cl-two num">
        <div style={rise(go, 0.4)}><small>ganas</small><b>4 pesos</b></div>
        <div style={rise(go, 1.0)}><small>en precios que subieron</small><b style={BAD}>4%</b></div>
      </div>
      <div className="num" style={{ fontSize: 26, ...rise(go, 1.7) }}>4 ÷ 1,04 <span className="muted">≈</span> <span style={GOOD}>3,85</span></div>
      <span style={{ ...NOTE, ...fade(go, 2.3) }}>Dividir por 1,04 es restar casi su 4%: 4 − 0,16</span>
    </Frame>
  );
}

/** UF + 4% con inflación 3,5%: los bloques se apilan, 4 + 3,5 y un sobrante de 0,14. */
function RealRule() {
  const { go, replay, n } = useReplay(200);
  const blocks = [
    { v: "4", w: 4, cls: "plus", note: "UF + 4%" },
    { v: "3,5", w: 3.5, cls: "neto", note: "inflación" },
    { v: "0,14", w: 0.5, cls: "cross", note: "4 × 3,5 ÷ 100" },
  ];
  return (
    <Frame n={n} replay={replay} gap={10}>
      <span className="eyebrow" style={rise(go, 0)}>Hipotecario UF + 4%</span>
      <div className="cl-stack num">
        {blocks.map((b, j) => (
          <div key={b.v} className={b.cls} style={{ flex: b.w, ...rise(go, 0.3 + j * 0.7) }}>
            <b>{b.v}</b>
            <small>{b.note}</small>
          </div>
        ))}
      </div>
      <div className="num" style={{ fontSize: 40, ...GOOD, ...rise(go, 2.6) }}>7,64%</div>
      <span style={{ ...NOTE, ...fade(go, 3.0) }}>en pesos, exacta</span>
    </Frame>
  );
}

export const CHILE_VISUALS: Record<string, () => ReactElement> = {
  "iva-hook": IvaHook,
  "iva-why": IvaWhy,
  "iva-rule": IvaRule,
  "siniva-hook": SinivaHook,
  "siniva-why": SinivaWhy,
  "siniva-rule": SinivaRule,
  "propina-hook": PropinaHook,
  "propina-why": PropinaWhy,
  "propina-rule": PropinaRule,
  "uf-hook": UfHook,
  "uf-why": UfWhy,
  "uf-rule": UfRule,
  "dolar-hook": DolarHook,
  "dolar-why": DolarWhy,
  "dolar-rule": DolarRule,
  "tasa-hook": TasaHook,
  "tasa-why": TasaWhy,
  "tasa-rule": TasaRule,
  "real-hook": RealHook,
  "real-why": RealWhy,
  "real-rule": RealRule,
};
