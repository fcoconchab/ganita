// Visuales animados de Finanzas y casos (hito 3b·1): regla del 72, CAGR por múltiplo, MOIC a TIR y punto de equilibrio.
// Todas las cuentas están verificadas en tests/finanzas.test.ts (incluidas las alturas de las columnas).
import type { CSSProperties, ReactElement } from "react";
import { ACC, GOOD, fade, rise, useReplay } from "./kit";
import { BAD, Frame, Ledger, NOTE, grow } from "./visualsChile";

/** 100 al 8% durante 9 años: 100, 108, 117, 126, 136, 147, 159, 171, 185, 200 (redondeado). */
export const R72_COLS = [100, 108, 117, 126, 136, 147, 159, 171, 185, 200];
/** 100 que se duplica en 6 años: crece 12,25% al año. */
export const CAGR_COLS = [100, 112, 126, 141, 159, 178, 200];
/** Constante exacta para duplicar a cada tasa: r × ln 2 ÷ ln(1 + r). */
export const K_EXACT: [number, number][] = [[2, 70], [4, 70.7], [6, 71.4], [8, 72.1], [10, 72.7], [12, 73.4], [20, 76], [26, 78]];
/** La grilla MOIC → TIR que se memoriza (redondeada a la unidad). */
export const GRID: [string, number[]][] = [["1,5x", [15, 11, 8]], ["2x", [26, 19, 15]], ["2,5x", [36, 26, 20]], ["3x", [44, 32, 25]]];

const NOTE_ACC: CSSProperties = { ...NOTE, color: "var(--accent)" };

/** Columnas que crecen una por una; la última se pinta. */
function Cols({ go, vals, d = 0.2, last = "acc" }: { go: boolean; vals: number[]; d?: number; last?: "acc" | "good" }) {
  const max = Math.max(...vals);
  return (
    <div className="fz-cols">
      {vals.map((v, k) => (
        <span key={k}>
          <b className="num" style={fade(go, d + k * 0.16 + 0.3)}>{k === 0 || k === vals.length - 1 ? v : ""}</b>
          <i className={k === vals.length - 1 ? last : ""} style={{ height: go ? `${(v / max) * 100}%` : "0%", transition: `height .5s var(--ease) ${d + k * 0.16}s` }} />
          <small>{k}</small>
        </span>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------- regla del 72

function R72Hook() {
  const { go, replay, n } = useReplay(250);
  return (
    <Frame n={n} replay={replay} gap={8}>
      <span className="eyebrow" style={rise(go, 0)}>$100 al 8% al año</span>
      <Cols go={go} vals={R72_COLS} />
      <div className="num" style={{ fontSize: 26, display: "flex", gap: 8, alignItems: "baseline", ...rise(go, 2.2) }}>
        <span>72 ÷ 8</span><span className="muted">=</span><span style={GOOD}>9 años</span>
      </div>
      <span style={{ ...NOTE, ...fade(go, 2.7) }}>exacto 9,01 · en el año 9 ya son $200</span>
    </Frame>
  );
}

/** La constante exacta para duplicar a cada tasa: cerca de 72 entre 6% y 10%, y sube con la tasa. */
function KRows({ go, rows, mark }: { go: boolean; rows: [number, number][]; mark: (r: number) => boolean }) {
  const lo = 68, hi = 79;
  return (
    <div className="fz-krows">
      {rows.map(([r, k], j) => (
        <div key={r} className="hrow" style={{ gridTemplateColumns: "40px 1fr 46px" }}>
          <span className="hlab num">{r}%</span>
          <div className="htrack"><i className={mark(r) ? "acc" : ""} style={grow(go, (k - lo) / (hi - lo), 0.2 + j * 0.15)} /></div>
          <span className="hval num" style={{ ...(mark(r) ? ACC : {}), ...fade(go, 0.5 + j * 0.15) }}>{String(k).replace(".", ",")}</span>
        </div>
      ))}
    </div>
  );
}

function R72Why() {
  const { go, replay, n } = useReplay(250);
  return (
    <Frame n={n} replay={replay} gap={10}>
      <span className="eyebrow" style={rise(go, 0)}>El número justo para duplicar, según la tasa</span>
      <KRows go={go} rows={K_EXACT.slice(0, 6)} mark={(r) => r >= 6 && r <= 10} />
      <div className="fz-chips num" style={rise(go, 1.6)}>
        {[2, 3, 4, 6, 8, 9, 12].map((d) => <span key={d}>72 ÷ {d} = {72 / d}</span>)}
      </div>
      <span style={{ ...NOTE, ...fade(go, 2.2) }}>72 está en la zona de 6% a 10% y se divide sin decimales</span>
    </Frame>
  );
}

function R72Rule() {
  const { go, replay, n } = useReplay(200);
  return (
    <Frame n={n} replay={replay} gap={8}>
      <Ledger go={go} gap={0.55} rows={[
        { k: "×3", v: "114 ÷ 8 = 14,25" },
        { k: "×4", v: "144 ÷ 8 = 18" },
        { k: "20%", v: "72 + (20 − 8) ÷ 3 = 76", tone: "acc" },
        { k: "", v: "76 ÷ 20 = 3,8" },
      ]} end={{ v: "3,8 años", note: "exacto 3,80 · con 72 darían 3,6" }} />
    </Frame>
  );
}

// ---------------------------------------------------------------- CAGR por múltiplo

function CagrHook() {
  const { go, replay, n } = useReplay(250);
  return (
    <Frame n={n} replay={replay} gap={8}>
      <span className="eyebrow" style={rise(go, 0)}>Ventas que se duplican en 6 años</span>
      <Cols go={go} vals={CAGR_COLS} last="good" />
      <div className="num" style={{ fontSize: 26, display: "flex", gap: 8, alignItems: "baseline", ...rise(go, 1.7) }}>
        <span>72 ÷ 6</span><span className="muted">=</span><span style={GOOD}>12% al año</span>
      </div>
      <span style={{ ...NOTE, ...fade(go, 2.2) }}>exacto 12,25%</span>
    </Frame>
  );
}

function CagrWhy() {
  const { go, replay, n } = useReplay(250);
  const rows: [string, number, string][] = [["×1,5", 42, "crece la mitad"], ["×2", 72, "duplica"], ["×3", 114, "triplica"], ["×4", 144, "2 × 72"]];
  return (
    <Frame n={n} replay={replay} gap={10}>
      <span className="eyebrow" style={rise(go, 0)}>Cada múltiplo tiene su número</span>
      <div className="fz-mult num">
        {rows.map(([m, k, note], j) => (
          <div key={m} style={rise(go, 0.3 + j * 0.45)}>
            <span>{m}</span>
            <i aria-hidden="true">→</i>
            <b style={m === "×2" ? ACC : undefined}>{k}</b>
            <small>{note}</small>
          </div>
        ))}
      </div>
      <div className="num" style={{ fontSize: 22, ...rise(go, 2.3) }}>número <span className="muted">÷</span> años <span className="muted">=</span> <span style={GOOD}>% al año</span></div>
    </Frame>
  );
}

function CagrRule() {
  const { go, replay, n } = useReplay(200);
  return (
    <Frame n={n} replay={replay} gap={8}>
      <Ledger go={go} gap={0.55} rows={[
        { k: "×3 en 10", v: "114 ÷ 10 = 11,4" },
        { k: "×1,5 en 5", v: "42 ÷ 5 = 8,4" },
        { k: "×3 en 3", v: "114 ÷ 3 = 38", tone: "bad" },
      ]} />
      <div className="fz-warn" style={rise(go, 2.1)}>
        <b className="num">exacto 44,2%</b>
        <span>sobre 15% al año, la regla se queda corta: usa la grilla de MOIC a TIR</span>
      </div>
    </Frame>
  );
}

// ---------------------------------------------------------------- MOIC a TIR

function MoicHook() {
  const { go, replay, n } = useReplay(250);
  return (
    <Frame n={n} replay={replay} gap={10}>
      <span className="eyebrow" style={rise(go, 0)}>Compras en 100, vendes en 300 a los 3 años</span>
      <div style={{ display: "flex", flexDirection: "column", gap: 10, width: "100%" }}>
        <div className="hrow" style={{ gridTemplateColumns: "92px 1fr 60px" }}>
          <span className="hlab" style={{ fontFamily: "var(--body)", fontSize: 13, fontWeight: 700 }}>regla del 114</span>
          <div className="htrack"><i style={{ ...grow(go, 38 / 48, 0.3), background: "var(--bad-soft)", boxShadow: "inset 0 0 0 1.5px var(--bad)" }} /></div>
          <span className="hval num" style={{ ...BAD, ...fade(go, 0.9) }}>38%</span>
        </div>
        <div className="hrow" style={{ gridTemplateColumns: "92px 1fr 60px" }}>
          <span className="hlab" style={{ fontFamily: "var(--body)", fontSize: 13, fontWeight: 700 }}>TIR real</span>
          <div className="htrack"><i style={{ ...grow(go, 44.2 / 48, 1.1), background: "var(--good-soft)", boxShadow: "inset 0 0 0 1.5px var(--good)" }} /></div>
          <span className="hval num" style={{ ...GOOD, ...fade(go, 1.7) }}>44,2%</span>
        </div>
      </div>
      <div className="num" style={{ fontSize: 22, ...rise(go, 2.2) }}>se queda corta por <span style={ACC}>6,2 puntos</span></div>
    </Frame>
  );
}

function MoicWhy() {
  const { go, replay, n } = useReplay(250);
  return (
    <Frame n={n} replay={replay} gap={10}>
      <span className="eyebrow" style={rise(go, 0)}>El número para duplicar sube con la tasa</span>
      <KRows go={go} rows={[[8, 72.1], [12, 73.4], [20, 76], [26, 78]]} mark={(r) => r >= 20} />
      <span style={{ ...NOTE_ACC, ...fade(go, 1.6) }}>private equity vive entre 15% y 45%: justo donde 72 no alcanza</span>
    </Frame>
  );
}

function MoicRule() {
  const { go, replay, n } = useReplay(200);
  return (
    <Frame n={n} replay={replay} gap={8}>
      <div className="fz-grid num">
        <span className="h" />
        {["3 años", "4 años", "5 años"].map((y, j) => <span key={y} className="h" style={fade(go, 0.1 + j * 0.08)}>{y}</span>)}
        {GRID.map(([m, vs], i) => (
          <div key={m} className="fz-grow">
            <span className="m" style={fade(go, 0.3 + i * 0.3)}>{m}</span>
            {vs.map((v, j) => (
              <b key={j} className={m === "2x" || m === "3x" ? "key" : ""} style={rise(go, 0.4 + i * 0.3 + j * 0.08)}>{v}%</b>
            ))}
          </div>
        ))}
      </div>
      <div className="num" style={{ fontSize: 19, ...rise(go, 1.9) }}>1,8x en 4 años: 11 + 0,6 × 8 <span className="muted">≈</span> <span style={GOOD}>15,8%</span></div>
      <span style={{ ...NOTE, ...fade(go, 2.4) }}>entre dos filas, la recta · exacto 15,8%</span>
    </Frame>
  );
}

// ---------------------------------------------------------------- punto de equilibrio

function BeHook() {
  const { go, replay, n } = useReplay(250);
  return (
    <Frame n={n} replay={replay} gap={8}>
      <span className="eyebrow" style={rise(go, 0)}>Fijos $12 millones · cada unidad deja $2.000</span>
      <div className="fz-fill">
        <div className="fz-fill-track">
          {Array.from({ length: 6 }, (_, k) => (
            <i key={k} style={{ ...fade(go, 0.4 + k * 0.3), transform: go ? "none" : "translateY(-14px)", transition: `opacity .35s ${0.4 + k * 0.3}s, transform .45s var(--ease) ${0.4 + k * 0.3}s` }}>
              <small>1.000</small>
            </i>
          ))}
        </div>
        <div className="fz-fill-line" style={fade(go, 0.2)}><span>$12 millones de fijos</span></div>
      </div>
      <div className="num" style={{ fontSize: 24, ...rise(go, 2.4) }}>12 millones ÷ 2.000 <span className="muted">=</span> <span style={GOOD}>6.000</span></div>
      <span style={{ ...NOTE, ...fade(go, 2.9) }}>cada bloque son 1.000 unidades que tapan $2 millones</span>
    </Frame>
  );
}

function BeWhy() {
  const { go, replay, n } = useReplay(250);
  return (
    <Frame n={n} replay={replay} gap={10}>
      <span className="eyebrow" style={rise(go, 0)}>Lo que deja una unidad</span>
      <div className="fz-price num">
        <div className="cost" style={{ ...grow(go, 0.6, 0.3) }}><b>$3.000</b><small>costo variable</small></div>
        <div className="margin" style={{ ...grow(go, 0.4, 0.9) }}><b>$2.000</b><small>margen</small></div>
      </div>
      <span style={{ ...NOTE, ...fade(go, 1.5) }}>precio $5.000</span>
      <div className="num" style={{ fontSize: 22, ...rise(go, 1.9) }}>5.000 − 3.000 <span className="muted">=</span> <span style={ACC}>2.000</span> <span style={NOTE}>para tapar los fijos</span></div>
    </Frame>
  );
}

function BeRule() {
  const { go, replay, n } = useReplay(200);
  return (
    <Frame n={n} replay={replay} gap={8}>
      <span className="eyebrow" style={rise(go, 0)}>Fijos $30 millones · margen 40%</span>
      <Ledger go={go} rows={[
        { k: "÷ 40%", v: "× 2,5", tone: "acc" },
        { v: "30 × 2,5 = 75" },
      ]} end={{ v: "$75 millones", note: "en ventas para empatar" }} />
      <div className="fz-chips num" style={rise(go, 2.0)}>
        <span>÷ 20% = × 5</span><span>÷ 25% = × 4</span><span>÷ 50% = × 2</span>
      </div>
    </Frame>
  );
}

export const FINANZAS_VISUALS: Record<string, () => ReactElement> = {
  "r72-hook": R72Hook,
  "r72-why": R72Why,
  "r72-rule": R72Rule,
  "cagr-hook": CagrHook,
  "cagr-why": CagrWhy,
  "cagr-rule": CagrRule,
  "moic-hook": MoicHook,
  "moic-why": MoicWhy,
  "moic-rule": MoicRule,
  "be-hook": BeHook,
  "be-why": BeWhy,
  "be-rule": BeRule,
};
