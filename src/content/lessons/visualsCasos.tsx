// Visuales animados de la base de casos (hito 1b, entrega 2): división, fracción ↔ %,
// bloques de %, variación % y magnitudes. Todas las cuentas están verificadas en tests/lessons.test.ts.
import type { CSSProperties, ReactElement } from "react";
import { ACC, GOOD, Replay, fade, rise, useReplay } from "./kit";

const COL = { display: "flex", flexDirection: "column", alignItems: "center" } as const;
const BIG = { fontSize: 32, display: "flex", gap: 10, alignItems: "baseline", justifyContent: "center", whiteSpace: "nowrap" } as const;
const NOTE: CSSProperties = { fontFamily: "var(--body)", fontSize: 13, fontWeight: 700, color: "var(--ink-3)", whiteSpace: "nowrap" };
const NOTE_ACC: CSSProperties = { ...NOTE, color: "var(--accent)" };

/** Barra que crece desde la izquierda hasta `w` (fracción del ancho). */
const grow = (go: boolean, w: number, d: number): CSSProperties => ({
  width: go ? `${w * 100}%` : "0%", transition: `width .7s var(--ease) ${d}s`,
});

// ---------------------------------------------------------------- división

/** 1.794 ÷ 6: 17 → 2 (sobran 5) · 59 → 9 (sobran 5) · 54 → 9 → 299. */
function DivHook() {
  const { go, replay, n } = useReplay(250);
  const rows: [string, string, string][] = [["17", "2", "sobran 5"], ["59", "9", "sobran 5"], ["54", "9", "justo"]];
  return (
    <>
      <div key={n} className="num" style={{ ...COL, gap: 12 }}>
        <span className="eyebrow" style={rise(go, 0)}>1.794 ÷ 6</span>
        <div className="drows">
          {rows.map(([chunk, q, rest], k) => (
            <div key={k} className="drow" style={rise(go, 0.3 + k * 0.7)}>
              <span><b>{chunk}</b> <span className="muted">÷ 6</span></span>
              <span className="muted">→</span>
              <b style={GOOD}>{q}</b>
              <span style={k < 2 ? NOTE_ACC : NOTE}>{rest}</span>
            </div>
          ))}
        </div>
        <span style={{ fontSize: 46, ...GOOD, ...rise(go, 2.5) }}>299</span>
      </div>
      <Replay onClick={replay} />
    </>
  );
}

/** Repartir: 17 centenas → 2 c/u y sobran 5 = 50 decenas; 59 decenas → 9 c/u y sobran 5 = 50 unidades; 54 → 9. */
function DivWhy() {
  const { go, replay, n } = useReplay(250);
  const rows = [
    { what: "17", unit: "centenas", q: "2", carry: "5 centenas = 50 decenas" },
    { what: "50 + 9 = 59", unit: "decenas", q: "9", carry: "5 decenas = 50 unidades" },
    { what: "50 + 4 = 54", unit: "unidades", q: "9", carry: "" },
  ];
  return (
    <>
      <div key={n} className="num" style={{ ...COL, gap: 6, width: "100%" }}>
        <span className="eyebrow" style={rise(go, 0)}>Repartir 1.794 entre 6</span>
        {rows.map((r, k) => (
          <div key={k} style={{ ...COL, gap: 4, width: "100%" }}>
            <div className="share" style={rise(go, 0.3 + k * 0.9)}>
              <span><b>{r.what}</b> <span style={NOTE}>{r.unit}</span></span>
              <span><b style={GOOD}>{r.q}</b> <span style={NOTE}>a cada uno</span></span>
            </div>
            {r.carry && <span style={{ ...NOTE_ACC, ...fade(go, 0.75 + k * 0.9) }}>↓ sobran {r.carry}</span>}
          </div>
        ))}
        <div style={{ ...BIG, fontSize: 30, marginTop: 6, ...rise(go, 3.0) }}>
          <span style={GOOD}>2</span><span className="muted">|</span><span style={GOOD}>9</span><span className="muted">|</span><span style={GOOD}>9</span>
        </div>
      </div>
      <Replay onClick={replay} />
    </>
  );
}

/** 784 ÷ 56 = 784 ÷ 7 ÷ 8: 112 y después 14. */
function DivRule() {
  const { go, replay, n } = useReplay(200);
  return (
    <>
      <div key={n} className="chain num">
        <span className="eyebrow" style={rise(go, 0)}>784 ÷ 56</span>
        <span style={{ ...NOTE_ACC, ...rise(go, 0.3) }}>56 = 7 × 8</span>
        <div className="chain-row" style={rise(go, 0.6)}><b>784</b></div>
        <div className="chain-step" style={fade(go, 1.1)}>↓ ÷ 7</div>
        <div className="chain-row" style={rise(go, 1.3)}><b>112</b></div>
        <div className="chain-step" style={fade(go, 1.8)}>↓ ÷ 8</div>
        <div className="chain-row" style={rise(go, 2.0)}><b style={GOOD}>14</b></div>
      </div>
      <Replay onClick={replay} />
    </>
  );
}

// ---------------------------------------------------------------- fracción ↔ %

/** 100 → mitad 50 → mitad 25 → mitad 12,5: 1/8 = 12,5%. */
function FracHook() {
  const { go, replay, n } = useReplay(250);
  const rows = [{ w: 1, v: "100", f: "1" }, { w: 0.5, v: "50", f: "1/2" }, { w: 0.25, v: "25", f: "1/4" }, { w: 0.125, v: "12,5", f: "1/8" }];
  return (
    <>
      <div key={n} style={{ display: "flex", flexDirection: "column", gap: 9, width: "100%" }}>
        {rows.map((r, k) => (
          <div key={k} className="hrow">
            <span className="hlab num" style={fade(go, k * 0.6)}>{r.f}</span>
            <div className="htrack"><i className={k === 3 ? "acc" : ""} style={grow(go, r.w, k * 0.6)} /></div>
            <span className="hval num" style={{ ...(k === 3 ? ACC : {}), ...fade(go, k * 0.6 + 0.4) }}>{r.v}%</span>
          </div>
        ))}
        <span className="bar-note" style={fade(go, 2.6)}>Cada fila es la mitad de la anterior</span>
      </div>
      <Replay onClick={replay} />
    </>
  );
}

/** 100 partido en 8 pedazos de 12,5; tres pedazos son 37,5. */
function FracBar() {
  const { go, replay, n } = useReplay(250);
  return (
    <>
      <div key={n} className="bars">
        <div className="bar-row">
          <div className="bar k8">
            {Array.from({ length: 8 }, (_, j) => (
              <span key={j} className={`seg num${j < 3 ? "" : " off"}`} style={{ ...fade(go, j * 0.08), transform: go ? "none" : "scaleY(.3)", transition: `opacity .3s ${j * 0.08}s, transform .3s var(--ease) ${j * 0.08}s, background .3s ${1.2 + j * 0.35}s` }}>12,5</span>
            ))}
          </div>
        </div>
        <div className="row between num" style={{ fontSize: 15, color: "var(--ink-3)", ...fade(go, 0.8) }}><span>0</span><span>100</span></div>
        <div className="num" style={{ ...BIG, ...rise(go, 2.4) }}>
          <span>3/8</span><span className="muted">=</span><span>3 × 12,5</span><span className="muted">=</span><span style={GOOD}>37,5%</span>
        </div>
      </div>
      <Replay onClick={replay} />
    </>
  );
}

/** Las anclas: exactas en verde, aproximadas con ≈. Y 7/25 = 28/100 = 28%. */
function FracRule() {
  const { go, replay, n } = useReplay(200);
  const anchors: [string, string, boolean][] = [
    ["1/2", "50", true], ["1/3", "33,3", false], ["1/4", "25", true], ["1/5", "20", true], ["1/6", "16,7", false],
    ["1/7", "14,3", false], ["1/8", "12,5", true], ["1/9", "11,1", false], ["1/10", "10", true], ["1/12", "8,3", false],
  ];
  return (
    <>
      <div key={n} style={{ ...COL, gap: 14, width: "100%" }}>
        <div className="anchors num">
          {anchors.map(([f, v, exact], k) => (
            <span key={f} className="anchor" style={rise(go, k * 0.12)}>
              <small>{f}</small><b style={exact ? GOOD : undefined}>{exact ? "" : "≈ "}{v}%</b>
            </span>
          ))}
        </div>
        <div className="num" style={{ ...BIG, fontSize: 26, ...rise(go, 1.6) }}>
          <span>7/25</span><span style={NOTE_ACC}>× 4</span><span>28/100</span><span className="muted">=</span><span style={GOOD}>28%</span>
        </div>
      </div>
      <Replay onClick={replay} />
    </>
  );
}

// ---------------------------------------------------------------- bloques de 10%, 5% y 1%

/** 15% de 84: correr la coma → 8,4; la mitad → 4,2; juntos → 12,6. */
function PctHook() {
  const { go, replay, n } = useReplay(250);
  return (
    <>
      <div key={n} className="num" style={{ ...COL, gap: 10 }}>
        <span className="eyebrow" style={rise(go, 0)}>15% de 84</span>
        <div style={{ ...BIG, ...rise(go, 0.3) }}><span style={NOTE}>10%</span><span>8<span style={ACC}>,</span>4</span><span style={NOTE}>corre la coma</span></div>
        <div style={{ ...BIG, ...rise(go, 1.0) }}><span style={NOTE}>5%</span><span>4,2</span><span style={NOTE}>la mitad</span></div>
        <div style={{ ...BIG, ...rise(go, 1.7) }}><span>8,4</span><span className="muted">+</span><span>4,2</span></div>
        <span style={{ fontSize: 46, ...GOOD, ...rise(go, 2.3) }}>12,6</span>
      </div>
      <Replay onClick={replay} />
    </>
  );
}

/** 84 en 10 bloques de 8,4: un bloque (10%) y medio bloque (5%) son 12,6. */
function PctBar() {
  const { go, replay, n } = useReplay(250);
  return (
    <>
      <div key={n} className="bars">
        <span className="bar-note" style={fade(go, 0)}>84 en 10 bloques de 8,4</span>
        <div className="bar-row">
          <div className="bar k10">
            {Array.from({ length: 10 }, (_, j) => (
              <span key={j} className={`seg${j === 0 ? "" : j === 1 ? " half" : " off"}`} style={{ ...fade(go, j * 0.06), transition: `opacity .3s ${j * 0.06}s` }} />
            ))}
          </div>
        </div>
        <div className="row between" style={{ gap: 8 }}>
          <span className="num" style={{ fontSize: 15, ...ACC, ...fade(go, 1.0) }}>10% = 8,4</span>
          <span className="num" style={{ fontSize: 15, ...ACC, ...fade(go, 1.5) }}>5% = 4,2</span>
          <span className="num" style={{ fontSize: 15, color: "var(--ink-3)", ...fade(go, 0.6) }}>100% = 84</span>
        </div>
        <div className="num" style={{ ...BIG, ...rise(go, 2.1) }}>
          <span>15%</span><span className="muted">=</span><span>8,4 + 4,2</span><span className="muted">=</span><span style={GOOD}>12,6</span>
        </div>
      </div>
      <Replay onClick={replay} />
    </>
  );
}

/** 34% de 150: 3 bloques de 10% (45) y 4 de 1% (6) → 51. */
function PctRule() {
  const { go, replay, n } = useReplay(200);
  return (
    <>
      <div key={n} className="num" style={{ ...COL, gap: 10 }}>
        <span className="eyebrow" style={rise(go, 0)}>34% de 150</span>
        <div className="drows">
          <div className="drow" style={rise(go, 0.3)}><span style={NOTE}>10%</span><b>15</b><span className="muted">× 3</span><b>45</b></div>
          <div className="drow" style={rise(go, 1.0)}><span style={NOTE}>1%</span><b>1,5</b><span className="muted">× 4</span><b>6</b></div>
        </div>
        <div style={{ ...BIG, ...rise(go, 1.7) }}><span>45</span><span className="muted">+</span><span>6</span><span className="muted">=</span><span style={GOOD}>51</span></div>
      </div>
      <Replay onClick={replay} />
    </>
  );
}

// ---------------------------------------------------------------- variación porcentual

/** De 80 a 92: subió 12; 12 ÷ 80 = 0,15 → 15%. */
function VarHook() {
  const { go, replay, n } = useReplay(250);
  return (
    <>
      <div key={n} className="num" style={{ ...COL, gap: 12 }}>
        <div style={{ ...BIG, fontSize: 38, ...rise(go, 0) }}><span>80</span><span className="muted">→</span><span>92</span></div>
        <span style={{ ...NOTE_ACC, fontSize: 15, ...rise(go, 0.6) }}>subió 12</span>
        <div style={{ ...BIG, ...rise(go, 1.2) }}><span style={ACC}>12</span><span className="muted">÷</span><span>80</span><span className="muted">=</span><span>0,15</span></div>
        <span style={{ fontSize: 50, ...GOOD, ...rise(go, 1.9) }}>15%</span>
      </div>
      <Replay onClick={replay} />
    </>
  );
}

/** La barra de 80 es el 100%, con una marca cada 10% (8). El tramo de 12 son 1,5 marcas: 15%. */
function VarBars() {
  const { go, replay, n } = useReplay(300);
  const W = 300, unit = W / 92; // 92 llena el ancho
  const x80 = 80 * unit;
  return (
    <>
      <svg key={n} className="vbars" viewBox="-6 -24 312 172" role="img" aria-label="12 sobre 80 es 15 por ciento">
        <text x="0" y="-8" className="lbl">80 = 100%</text>
        <rect x="0" y="0" height="34" rx="7" className="vb" style={{ width: go ? x80 : 0, transition: "width .7s var(--ease)" }} />
        {Array.from({ length: 9 }, (_, k) => (
          <line key={k} x1={(k + 1) * 8 * unit} y1="5" x2={(k + 1) * 8 * unit} y2="29" className="vtick" style={fade(go, 0.7 + k * 0.05)} />
        ))}
        <text x="0" y="54" className="lbl small" style={fade(go, 1.2)}>cada marca: 8 = 10%</text>
        <rect x="0" y="70" height="34" rx="7" className="vb" style={{ width: go ? x80 : 0, transition: "width .7s var(--ease) 1.4s" }} />
        <text x={x80 / 2} y="92" textAnchor="middle" className="lbl" style={fade(go, 1.8)}>80</text>
        <rect x={x80} y="70" height="34" rx="7" className="vb acc" style={{ width: go ? 12 * unit : 0, transition: "width .6s var(--ease) 2.1s" }} />
        <text x={x80 + 6 * unit} y="92" textAnchor="middle" className="lbl acc" style={fade(go, 2.6)}>+12</text>
        <text x={W} y="122" textAnchor="end" className="lbl">92</text>
        <text x={W / 2} y="146" textAnchor="middle" className="lbl good" style={fade(go, 3.0)}>12 es una marca y media: 15%</text>
      </svg>
      <Replay onClick={replay} />
    </>
  );
}

/** Bajar: de 80 a 68 = 15% · la trampa de la base: de 92 a 80 = 12 ÷ 92 ≈ 13%. */
function VarRule() {
  const { go, replay, n } = useReplay(200);
  return (
    <>
      <div key={n} className="num" style={{ display: "flex", gap: 16, justifyContent: "center", width: "100%" }}>
        <div className="mini">
          <span className="eyebrow" style={rise(go, 0)}>de 80 a 68</span>
          <div className="mini-line" style={{ fontSize: 28, ...rise(go, 0.4) }}>12 <span className="muted">÷</span> <span style={ACC}>80</span></div>
          <div className="mini-line" style={{ ...GOOD, ...rise(go, 1.0) }}>−15%</div>
        </div>
        <i className="vsep" style={fade(go, 1.3)} />
        <div className="mini">
          <span className="eyebrow" style={rise(go, 1.4)}>de 92 a 80</span>
          <div className="mini-line" style={{ fontSize: 28, ...rise(go, 1.8) }}>12 <span className="muted">÷</span> <span style={ACC}>92</span></div>
          <div className="mini-line" style={{ ...GOOD, ...rise(go, 2.4) }}>≈ −13%</div>
          <span style={{ ...NOTE_ACC, ...fade(go, 2.8) }}>otra base, otro %</span>
        </div>
      </div>
      <Replay onClick={replay} />
    </>
  );
}

// ---------------------------------------------------------------- ceros y magnitudes

/** 3,2 millones × 4.500: los números por un lado (14,4), los nombres por otro (mil millones). */
function MagHook() {
  const { go, replay, n } = useReplay(250);
  return (
    <>
      <div key={n} className="num" style={{ ...COL, gap: 10, width: "100%" }}>
        <span className="eyebrow" style={rise(go, 0)}>3,2 millones × 4.500</span>
        <div className="lanes">
          <div className="lane" style={rise(go, 0.3)}><span style={NOTE}>números</span><b>3,2 × 4,5 = 14,4</b></div>
          <div className="lane" style={rise(go, 1.0)}><span style={NOTE}>nombres</span><b style={ACC}>millón × mil</b><span style={NOTE_ACC}>= mil millones</span></div>
        </div>
        <div style={{ ...BIG, fontSize: 28, ...rise(go, 1.8) }}><span>14,4</span><span style={{ ...NOTE, fontSize: 15 }}>mil millones</span></div>
        <div style={{ ...BIG, ...rise(go, 2.4) }}><span style={GOOD}>14.400</span><span style={{ ...NOTE, fontSize: 15, color: "var(--good)" }}>millones</span></div>
      </div>
      <Replay onClick={replay} />
    </>
  );
}

/** La escalera: cada peldaño son tres ceros más. El billion inglés cae en nuestros mil millones. */
function MagLadder() {
  const { go, replay, n } = useReplay(250);
  const steps = [
    { name: "mil", v: "1.000", pow: "10³" },
    { name: "millón", v: "1.000.000", pow: "10⁶" },
    { name: "mil millones", v: "1.000.000.000", pow: "10⁹", tag: "= billion (inglés)" },
    { name: "billón", v: "un millón de millones", pow: "10¹²" },
  ];
  return (
    <>
      <div key={n} className="ladder">
        {steps.map((s, k) => (
          <div key={s.name} className="rung" style={{ marginLeft: k * 14, ...rise(go, k * 0.6) }}>
            <span className="rung-pow num">{s.pow}</span>
            <span className="rung-body">
              <b>{s.name}</b>
              <span className="num">{s.v}</span>
              {s.tag && <span style={{ ...NOTE_ACC, ...fade(go, 2.6) }}>{s.tag}</span>}
            </span>
          </div>
        ))}
        <span className="bar-note" style={fade(go, 2.4)}>Cada peldaño: × 1.000, tres ceros más</span>
      </div>
      <Replay onClick={replay} />
    </>
  );
}

/** 18.000 millones ÷ 3,6 millones: 18.000 ÷ 3,6 = 5.000 y los millones se cancelan. US$ 2,5 billion = US$ 2.500 millones. */
function MagRule() {
  const { go, replay, n } = useReplay(200);
  return (
    <>
      <div key={n} className="num" style={{ ...COL, gap: 12, width: "100%" }}>
        <span className="eyebrow" style={rise(go, 0)}>18.000 millones ÷ 3,6 millones</span>
        <div className="lanes">
          <div className="lane" style={rise(go, 0.3)}><span style={NOTE}>números</span><b>18.000 ÷ 3,6 = 5.000</b></div>
          <div className="lane" style={rise(go, 0.9)}><span style={NOTE}>nombres</span><b style={ACC}>millones ÷ millones</b><span style={{ ...NOTE_ACC, marginLeft: 74 }}>se cancelan</span></div>
        </div>
        <span style={{ fontSize: 40, ...GOOD, ...rise(go, 1.5) }}>5.000</span>
        <i className="sep" style={fade(go, 1.9)} />
        <div style={{ ...COL, gap: 2, fontFamily: "var(--display)", fontSize: 22, ...rise(go, 2.1) }}>
          <span>US$ 2,5 billion</span>
          <span><span className="muted">= </span><span style={GOOD}>US$ 2.500 millones</span></span>
        </div>
      </div>
      <Replay onClick={replay} />
    </>
  );
}

export const CASOS_VISUALS: Record<string, () => ReactElement> = {
  "div-hook": DivHook,
  "div-why": DivWhy,
  "div-rule": DivRule,
  "frac-hook": FracHook,
  "frac-bar": FracBar,
  "frac-rule": FracRule,
  "pct-hook": PctHook,
  "pct-bar": PctBar,
  "pct-rule": PctRule,
  "var-hook": VarHook,
  "var-bars": VarBars,
  "var-rule": VarRule,
  "mag-hook": MagHook,
  "mag-ladder": MagLadder,
  "mag-rule": MagRule,
};
