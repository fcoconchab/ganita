// Visuales animados del hito M (retener números): decir y soltar, y bloques de 3 cifras.
// Todas las cuentas que aparecen acá están verificadas en tests/retener.test.ts.
import type { CSSProperties, ReactElement } from "react";
import { ACC, GOOD, Replay, fade, rise, useReplay } from "./kit";

/** Aparece y después se apaga (el parcial que se suelta). */
const inOut = (go: boolean, d: number, dur = 1.1): CSSProperties =>
  go ? { animation: `ret-in-out ${dur}s var(--ease) ${d}s both` } : { opacity: 0 };
/** Aparece y se queda. */
const inStay = (go: boolean, d: number): CSSProperties =>
  go ? { animation: `ret-in .45s var(--ease) ${d}s both` } : { opacity: 0 };

// ---------------------------------------------------------------- decir y soltar

/** 347 × 6: cada parte entra, se suma a la cabeza y se suelta. 1.800 → 2.040 → 2.082. */
function SoltarHook() {
  const { go, replay, n } = useReplay(250);
  const pieces = [
    { t: "300 × 6 = 1.800", d: 0.3 },
    { t: "40 × 6 = 240", d: 1.5 },
    { t: "7 × 6 = 42", d: 2.7 },
  ];
  const totals = [
    { t: "1.800", d: 0.9 },
    { t: "2.040", d: 2.1 },
    { t: "2.082", d: 3.3, last: true },
  ];
  return (
    <>
      <div key={n} className="ret">
        <span className="eyebrow">347 × 6</span>
        <div className="ret-pieces num">
          {pieces.map((p) => <span key={p.t} style={inOut(go, p.d, 1.2)}>{p.t}</span>)}
        </div>
        <div className="ret-head">
          <span className="ret-head-label">en tu cabeza</span>
          <div className="ret-head-num num">
            {totals.map((x) => (
              <b key={x.t} style={x.last ? { ...inStay(go, x.d), ...GOOD } : inOut(go, x.d, 1.2)}>{x.t}</b>
            ))}
          </div>
        </div>
        <span className="small muted" style={fade(go, 3.8)}>Un solo número a la vez</span>
      </div>
      <Replay onClick={replay} />
    </>
  );
}

/** La cabeza tiene 4 casilleros: la cuenta escrita de memoria pide 6; soltando, 1. */
function SoltarWhy() {
  const { go, replay, n } = useReplay(250);
  const written = ["2", "8", "0", "2", "llevo 4", "llevo 2"];
  return (
    <>
      <div key={n} className="ret" style={{ gap: 16 }}>
        <div className="ret-slots-row">
          <span className="ret-slots-title" style={rise(go, 0)}>Cuenta escrita, de memoria</span>
          <div className="ret-slots" style={{ marginBottom: 40 }}>
            {[0, 1, 2, 3].map((k) => <i key={k} className="ret-slot" />)}
            {written.map((w, k) => (
              <span key={k} className={`ret-chip${k >= 4 ? " over" : ""}`} style={{ left: `calc(${k % 4} * 25% + 4px)`, ...inStay(go, 0.3 + k * 0.25) }}>{w}</span>
            ))}
          </div>
          <span className="small" style={{ color: "var(--bad)", fontWeight: 700, ...fade(go, 2) }}>6 cosas: no caben</span>
        </div>
        <div className="ret-slots-row">
          <span className="ret-slots-title" style={rise(go, 2.3)}>Decir y soltar</span>
          <div className="ret-slots">
            {[0, 1, 2, 3].map((k) => <i key={k} className="ret-slot" />)}
            <span className="ret-chip good" style={{ left: 4, ...inStay(go, 2.6) }}>2.040</span>
          </div>
          <span className="small" style={{ color: "var(--good)", fontWeight: 700, ...fade(go, 3) }}>1 cosa: sobra espacio</span>
        </div>
      </div>
      <Replay onClick={replay} />
    </>
  );
}

/** 2.347 × 6: 12.000 → 13.800 → 14.040 → 14.082. */
function SoltarRule() {
  const { go, replay, n } = useReplay(200);
  const rows = [
    { step: "2.000 × 6", t: "12.000" },
    { step: "+ 1.800", t: "13.800" },
    { step: "+ 240", t: "14.040" },
    { step: "+ 42", t: "14.082" },
  ];
  return (
    <>
      <div key={n} className="chain">
        <span className="eyebrow" style={rise(go, 0)}>2.347 × 6</span>
        {rows.map((r, k) => (
          <div key={r.t} className="chain-row" style={rise(go, 0.4 + k * 0.6)}>
            <span className="chain-step" style={{ minWidth: 76, textAlign: "right" }}>{r.step}</span>
            <b style={k === rows.length - 1 ? GOOD : k < rows.length - 1 ? { opacity: 0.55 } : undefined}>{r.t}</b>
          </div>
        ))}
      </div>
      <Replay onClick={replay} />
    </>
  );
}

// ---------------------------------------------------------------- bloques de 3 cifras

/** 4380000: las 7 cifras se juntan en 2 bloques con nombre (y uno de ceros). */
function BloquesHook() {
  const { go, replay, n } = useReplay(400);
  const blocks = [
    { d: "4", name: "millones" },
    { d: "380", name: "mil" },
    { d: "000", name: "" },
  ];
  return (
    <>
      <div key={n} className="ret">
        <div className={`blk-row num${go ? " go" : ""}`}>
          {blocks.map((b, k) => (
            <span key={k} className={`blk${b.name ? "" : " zeros"}`}>
              <b>{b.d.split("").map((c, j) => <span key={j}>{c}</span>)}</b>
              <small style={fade(go, 1.1 + k * 0.3)}>{b.name || " "}</small>
            </span>
          ))}
        </div>
        <span className="ret-say" style={rise(go, 2)}>"4 millones 380 mil"</span>
      </div>
      <Replay onClick={replay} />
    </>
  );
}

/** 7 cifras sueltas contra 2 bloques con nombre. */
function BloquesWhy() {
  const { go, replay, n } = useReplay(250);
  const digits = ["4", "3", "8", "0", "0", "0", "0"];
  return (
    <>
      <div key={n} className="ret" style={{ gap: 18 }}>
        <div className="ret-slots-row">
          <span className="ret-slots-title" style={rise(go, 0)}>Cifras sueltas</span>
          <div className="digit-row num">
            {digits.map((d, k) => <span key={k} className={`ret-chip static${k >= 4 ? " over" : ""}`} style={inStay(go, 0.2 + k * 0.12)}>{d}</span>)}
          </div>
          <span className="small" style={{ color: "var(--bad)", fontWeight: 700, ...fade(go, 1.3) }}>7 cosas</span>
        </div>
        <div className="ret-slots-row">
          <span className="ret-slots-title" style={rise(go, 1.6)}>Por bloques</span>
          <div className="digit-row num">
            <span className="ret-chip static good" style={inStay(go, 1.9)}>4 millones</span>
            <span className="ret-chip static good" style={inStay(go, 2.2)}>380 mil</span>
          </div>
          <span className="small" style={{ color: "var(--good)", fontWeight: 700, ...fade(go, 2.6) }}>2 cosas</span>
        </div>
      </div>
      <Replay onClick={replay} />
    </>
  );
}

/** "12 millones 40 mil 5" = 12 | 040 | 005, no 12.405. */
function BloquesRule() {
  const { go, replay, n } = useReplay(250);
  const blocks = [
    { pad: "", d: "12", name: "millones" },
    { pad: "0", d: "40", name: "mil" },
    { pad: "00", d: "5", name: "unidades" },
  ];
  return (
    <>
      <div key={n} className="ret">
        <span className="ret-say" style={rise(go, 0)}>"12 millones 40 mil 5"</span>
        <div className="blk-row go num">
          {blocks.map((b, k) => (
            <span key={k} className="blk">
              <b style={rise(go, 0.5 + k * 0.4)}>
                {b.pad && <span style={{ ...ACC, ...fade(go, 1.9 + k * 0.3) }}>{b.pad}</span>}
                <span>{b.d}</span>
              </b>
              <small style={fade(go, 0.7 + k * 0.4)}>{b.name}</small>
            </span>
          ))}
        </div>
        <div className="row" style={{ gap: 18, justifyContent: "center" }}>
          <span className="num ret-wrong" style={rise(go, 2.6)}>12.405</span>
          <span className="num" style={{ fontSize: 30, ...GOOD, ...rise(go, 3) }}>12.040.005</span>
        </div>
      </div>
      <Replay onClick={replay} />
    </>
  );
}

export const RETENER_VISUALS: Record<string, () => ReactElement> = {
  "soltar-hook": SoltarHook,
  "soltar-why": SoltarWhy,
  "soltar-rule": SoltarRule,
  "bloques-hook": BloquesHook,
  "bloques-why": BloquesWhy,
  "bloques-rule": BloquesRule,
};
