// Visuales animados del hito 5·2: código fonético y el día de la semana de cualquier fecha.
// Las palabras salen de PEGS y los días se calculan con memoria.ts: lo prueba tests/memoria.test.ts.
import { type ReactElement, useEffect, useState } from "react";
import { CENTURY, MONTHS, PEGS, SOUNDS, WEEK, anchorOf, daysIn, doomsday, odd11, segments, weekday } from "../../core/memoria";
import { ACC, GOOD, Replay, fade, rise, useReplay } from "./kit";

const COL = { display: "flex", flexDirection: "column", alignItems: "center" } as const;
const NOTE = { fontSize: 14.5, fontFamily: "var(--body)", fontWeight: 700, color: "var(--ink-3)", whiteSpace: "nowrap" } as const;
const dayOf = (k: number) => WEEK[((k % 7) + 7) % 7].toLowerCase();

/** Una palabra con sus consonantes destacadas: Li·ma → L y m en acento. */
function Peg({ w, on = true }: { w: string; on?: boolean }) {
  return <span className="mc-word">{segments(w).map((s, i) => <span key={i} className={s.digit && on ? "mc-c" : undefined}>{s.text}</span>)}</span>;
}

// ---------------------------------------------------------------- código fonético

/** 5.388 → 53 y 88 → l·m y j·f → Lima Jefe. */
function FonHook() {
  const { go, replay, n } = useReplay(250);
  const pairs = [53, 88];
  return (
    <>
      <div key={n} style={{ ...COL, gap: 12, width: "100%", paddingBottom: 30 }}>
        <span className="eyebrow" style={rise(go, 0)}>El primer parcial de 2.347²</span>
        <span className="num" style={{ fontSize: 46, letterSpacing: "-0.01em", ...rise(go, 0.2) }}>5.388.000</span>
        <div className="mc-pairs">
          {pairs.map((p, i) => {
            const w = PEGS[p];
            const cons = segments(w).filter((s) => s.digit);
            return (
              <div key={p} className="mc-pair">
                <span className="num mc-big" style={rise(go, 0.8 + i * 0.3)}>{p}</span>
                <span className="mc-arrow" style={fade(go, 1.5 + i * 0.3)}>↓</span>
                <span className="mc-cons" style={rise(go, 1.7 + i * 0.3)}>{cons.map((s) => s.text.toLowerCase()).join(" · ")}</span>
                <span className="mc-arrow" style={fade(go, 2.4 + i * 0.3)}>↓</span>
                <span style={rise(go, 2.6 + i * 0.3)}><Peg w={w} /></span>
              </div>
            );
          })}
        </div>
        <span style={{ ...NOTE, ...rise(go, 3.6) }}>el jefe de Lima espera</span>
      </div>
      <Replay onClick={replay} />
    </>
  );
}

/** Por qué cada consonante: la razón para recordarla. */
const KEY_NOTES = ["c de cero", "un palo", "dos patas", "tres patas", "cuatRo", "L es 50", "suena sh", "suena dura", "dos rulos", "9 al espejo"];

/** Las diez cifras con su sonido, en el orden del teclado (1 a 9 y el 0 al final). */
function FonKeys() {
  const { go, replay, n } = useReplay(250);
  const order = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0];
  return (
    <>
      <div key={n} style={{ ...COL, gap: 10, width: "100%", paddingBottom: 30 }}>
        <div className="mc-keys">
          {order.map((d, i) => (
            <div key={d} className="mc-key" style={rise(go, 0.15 + i * 0.22)}>
              <b className="num">{d}</b>
              <span className="mc-snd">{SOUNDS[d]}</span>
              <i>{KEY_NOTES[d]}</i>
            </div>
          ))}
        </div>
        <span style={{ ...NOTE, ...rise(go, 2.6) }}>vocales, h y w: no valen nada</span>
      </div>
      <Replay onClick={replay} />
    </>
  );
}

/** Las 100 palabras, de a una decena: avanzan solas y se elige la decena con los puntos. */
function FonPegs() {
  const [dec, setDec] = useState(3);
  const [auto, setAuto] = useState(true);
  useEffect(() => {
    if (!auto) return;
    const t = setTimeout(() => setDec((x) => (x + 1) % 10), 3200);
    return () => clearTimeout(t);
  }, [dec, auto]);
  return (
    <div style={{ ...COL, gap: 12, width: "100%" }}>
      <div key={dec} className="mc-pegs">
        {Array.from({ length: 10 }, (_, u) => {
          const k = dec * 10 + u;
          return (
            <div key={k} className="mc-peg" style={{ animationDelay: `${u * 40}ms` }}>
              <b className="num">{String(k).padStart(2, "0")}</b>
              <Peg w={PEGS[k]} />
            </div>
          );
        })}
      </div>
      <div className="mc-dots" role="tablist" aria-label="Decena">
        {Array.from({ length: 10 }, (_, d) => (
          <button key={d} role="tab" aria-selected={d === dec} aria-label={`Del ${d}0 al ${d}9`} className={d === dec ? "on" : undefined} onClick={() => { setAuto(false); setDec(d); }}>
            {d}
          </button>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- calendario: el mes en una grilla

/** Un mes en grilla (lunes primero). `marks`: día → clase (acc, good). */
function MonthGrid({ y, m, marks, go, every = 0.04 }: { y: number; m: number; marks: Record<number, string>; go: boolean; every?: number }) {
  const first = weekday(y, m, 1);
  const days = daysIn(y, m);
  return (
    <div className="mc-month">
      {WEEK.map((w) => <span key={w} className="mc-wh">{w.slice(0, 2)}</span>)}
      {Array.from({ length: first }, (_, i) => <span key={`e${i}`} />)}
      {Array.from({ length: days }, (_, i) => {
        const d = i + 1;
        return <span key={d} className={`mc-d num${marks[d] ? ` ${marks[d]}` : ""}`} style={fade(go, 0.1 + i * every)}>{d}</span>;
      })}
    </div>
  );
}

/** 18 de septiembre de 2026: el 5 es sábado, el 12 y el 19 también; el 18 es el día antes. */
function CalHook() {
  const { go, replay, n } = useReplay(250);
  const [k, setK] = useState(-1);
  useEffect(() => {
    setK(-1);
    if (!go) return;
    const ts = [1500, 2200, 2900, 3800].map((ms, i) => setTimeout(() => setK(i), ms));
    return () => ts.forEach(clearTimeout);
  }, [go, n]);
  const marks: Record<number, string> = {};
  if (k >= 0) marks[5] = "acc";
  if (k >= 1) marks[12] = "acc";
  if (k >= 2) marks[19] = "acc";
  if (k >= 3) marks[18] = "good";
  return (
    <>
      <div key={n} style={{ ...COL, gap: 10, width: "100%", paddingBottom: 30 }}>
        <span className="eyebrow" style={rise(go, 0)}>Septiembre de 2026</span>
        <MonthGrid y={2026} m={9} marks={marks} go={go} every={0.02} />
        <div className="mc-line num" style={rise(go, 1.6)}>
          <span style={ACC}>5</span><span className="muted">→</span><span style={k >= 1 ? ACC : undefined}>12</span><span className="muted">→</span><span style={k >= 2 ? ACC : undefined}>19</span>
          <span className="mc-tag">sábado</span>
        </div>
        <div className="mc-line num" style={rise(go, 3.9)}>
          <span style={GOOD}>18</span><span className="muted">=</span><span>19 − 1</span><span className="mc-tag good">viernes</span>
        </div>
      </div>
      <Replay onClick={replay} />
    </>
  );
}

/** 4/4, 6/6, 8/8, 10/10 y 12/12: 63 días entre cada una, todas sábado en 2026. */
function CalAnchors() {
  const { go, replay, n } = useReplay(250);
  const ds = [4, 6, 8, 10, 12];
  const dd = dayOf(doomsday(2026));
  return (
    <>
      <div key={n} style={{ ...COL, gap: 12, width: "100%", paddingBottom: 30 }}>
        <div className="mc-chain">
          {ds.map((d, i) => (
            <div key={d} className="mc-link">
              {i > 0 && <span className="mc-gap" style={fade(go, 0.5 + i * 0.5)}>63</span>}
              <div className="cal-page sm" style={rise(go, 0.3 + i * 0.5)}>
                <b>{MONTHS[d - 1].slice(0, 3)}</b><span className="num">{d}</span><i>{dd.slice(0, 3)}</i>
              </div>
            </div>
          ))}
        </div>
        <span style={{ ...NOTE, ...rise(go, 3.0) }}>63 días = 9 semanas justas</span>
        <span style={{ fontSize: 26, fontFamily: "var(--display)", ...ACC, ...rise(go, 3.5) }}>en 2026, todas {dd}</span>
      </div>
      <Replay onClick={replay} />
    </>
  );
}

/** Las 12 fechas ancla, por grupo: pares, de 9 a 5 en el 7‑Eleven, y enero, febrero y marzo. */
function CalRule() {
  const { go, replay, n } = useReplay(250);
  const group = (m: number) => (m % 2 === 0 && m >= 4 ? 0 : [5, 7, 9, 11].includes(m) ? 1 : 2);
  const label = (m: number) => (m === 1 ? "3 · 4" : m === 2 ? "28 · 29" : String(anchorOf(2026, m)));
  const delay = [0.3, 1.5, 2.7];
  return (
    <>
      <div key={n} style={{ ...COL, gap: 12, width: "100%", paddingBottom: 30 }}>
        <div className="mc-year">
          {MONTHS.map((name, i) => {
            const m = i + 1, g = group(m);
            return (
              <div key={name} className={`mc-mo g${g}`} style={rise(go, delay[g] + (m % 6) * 0.06)}>
                <i>{name.slice(0, 3)}</i>
                <b className="num">{label(m)}</b>
              </div>
            );
          })}
        </div>
        <div className="mc-legend">
          <span className="g0" style={fade(go, 0.6)}>pares</span>
          <span className="g1" style={fade(go, 1.8)}>de 9 a 5 en el 7‑Eleven</span>
          <span className="g2" style={fade(go, 3.0)}>3, el último y el 14 (bisiesto: 4 y 29)</span>
        </div>
      </div>
      <Replay onClick={replay} />
    </>
  );
}

// ---------------------------------------------------------------- calendario: el año

/** Los pasos de un año, uno tras otro, y el ancla al final. */
function YearRows({ y, go, start = 0.4 }: { y: number; go: boolean; start?: number }) {
  const yy = y % 100, c = y - yy;
  const o = odd11(yy);
  const rows: [string, string][] = [
    [yy % 2 ? `${yy} impar` : `${yy} par`, yy % 2 ? `+ 11 = ${o.first}` : "queda igual"],
    ["mitad", String(o.half)],
    [o.half % 2 ? `${o.half} impar` : `${o.half} par`, o.half % 2 ? `+ 11 = ${o.t}` : "queda igual"],
    [`${o.t} ÷ 7 deja ${o.rest}`, o.rest ? `faltan ${o.shift}` : "+ 0"],
  ];
  const cd = dayOf(CENTURY[c]);
  return (
    <>
      <div className="gl-rows mc-rows">
        {rows.map(([l, v], i) => (
          <div key={l + i} className="gl-row" style={rise(go, start + i * 0.55)}>
            <span className="gl-l">{l}</span><span /><span className="gl-v">{v}</span>
          </div>
        ))}
      </div>
      <div className="mc-line" style={rise(go, start + rows.length * 0.55 + 0.2)}>
        <span>{c}</span><span className="mc-tag">{cd}</span><span className="muted">+ {o.shift}</span><span className="muted">=</span>
        <span className="mc-tag good">{dayOf(doomsday(y))}</span>
      </div>
    </>
  );
}

/** 20 de julio de 1969: el ancla del año y después el mes. */
function AnoHook() {
  const { go, replay, n } = useReplay(250);
  return (
    <>
      <div key={n} className="num" style={{ ...COL, gap: 8, width: "100%", paddingBottom: 34 }}>
        <YearRows y={1969} go={go} start={0.3} />
        <div className="mc-line" style={rise(go, 3.9)}>
          <span>julio</span><span style={ACC}>18</span><span className="mc-tag">viernes</span><span className="muted">+ 2 =</span><span className="mc-tag good">domingo</span>
        </div>
      </div>
      <Replay onClick={replay} />
    </>
  );
}

/** Por qué: el ancla avanza un día por año y dos en los bisiestos. De 1900 a 1969: 86 días, 12 semanas y 2. */
function AnoWhy() {
  const { go, replay, n } = useReplay(250);
  const [at, setAt] = useState(2);
  useEffect(() => {
    setAt(2);
    if (!go) return;
    const ts = [setTimeout(() => setAt(3), 2600), setTimeout(() => setAt(4), 3000)];
    return () => ts.forEach(clearTimeout);
  }, [go, n]);
  const rows: [string, string][] = [["69 años", "69 días"], ["17 bisiestos", "+ 17 días"], ["86 días", "12 semanas + 2"]];
  return (
    <>
      <div key={n} className="num" style={{ ...COL, gap: 12, width: "100%", paddingBottom: 30 }}>
        <div className="mc-week">
          {WEEK.map((w, i) => <span key={w} className={i === at ? "on" : i === 2 ? "from" : undefined}>{w.slice(0, 2)}</span>)}
        </div>
        <span style={{ ...NOTE, ...rise(go, 0.2) }}>1900 · miércoles</span>
        <div className="gl-rows">
          {rows.map(([l, v], i) => (
            <div key={l} className="gl-row" style={rise(go, 0.6 + i * 0.6)}>
              <span className="gl-l">{l}</span><span /><span className="gl-v">{v}</span>
            </div>
          ))}
        </div>
        <span style={{ fontSize: 28, fontFamily: "var(--display)", ...ACC, ...rise(go, 3.2) }}>1969 · viernes</span>
      </div>
      <Replay onClick={replay} />
    </>
  );
}

/** 2026 con el siglo 2000: 26 → 13 → 24 → deja 3 → faltan 4 → martes + 4 = sábado. */
function AnoRule() {
  const { go, replay, n } = useReplay(250);
  return (
    <>
      <div key={n} className="num" style={{ ...COL, gap: 10, width: "100%", paddingBottom: 30 }}>
        <span className="eyebrow" style={rise(go, 0)}>El ancla de 2026</span>
        <YearRows y={2026} go={go} start={0.3} />
      </div>
      <Replay onClick={replay} />
    </>
  );
}

export const MEMORIA_VISUALS: Record<string, () => ReactElement> = {
  "fon-hook": FonHook,
  "fon-keys": FonKeys,
  "fon-pegs": FonPegs,
  "cal-hook": CalHook,
  "cal-anchors": CalAnchors,
  "cal-rule": CalRule,
  "ano-hook": AnoHook,
  "ano-why": AnoWhy,
  "ano-rule": AnoRule,
};
