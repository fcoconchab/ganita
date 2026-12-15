// Visuales animados de los métodos generales (hito 1b): compensación, complemento y distributiva.
// Todas las cuentas que aparecen acá están verificadas en tests/lessons.test.ts.
import type { CSSProperties, ReactElement } from "react";
import { ACC, GOOD, Replay, fade, rise, useReplay } from "./kit";

const BIG = { fontSize: 34, display: "flex", gap: 10, alignItems: "baseline", justifyContent: "center" } as const;
const COL = { display: "flex", flexDirection: "column", alignItems: "center" } as const;

/** Trazo que se dibuja de punta a punta (largo aproximado `len`). */
const draw = (go: boolean, len: number, d: number, dur = 0.8): CSSProperties => ({
  strokeDasharray: len, strokeDashoffset: go ? 0 : len, transition: `stroke-dashoffset ${dur}s var(--ease) ${d}s`,
});

// ---------------------------------------------------------------- compensación

/** 543 + 386: 386 = 400 − 14 → 943 − 14 → 929. */
function CompHook() {
  const { go, replay, n } = useReplay(250);
  return (
    <>
      <div key={n} className="num" style={{ ...COL, gap: 10 }}>
        <span className="eyebrow" style={rise(go, 0)}>543 + 386</span>
        <span className="small muted" style={rise(go, 0.3)}>386 = 400 − 14</span>
        <div style={{ ...BIG, ...rise(go, 0.6) }}><span>543</span><span className="muted">+</span><span style={ACC}>400</span></div>
        <div style={{ ...BIG, ...rise(go, 1.3) }}><span>943</span><span className="muted">−</span><span style={ACC}>14</span></div>
        <span style={{ fontSize: 50, ...GOOD, ...rise(go, 2.0) }}>929</span>
      </div>
      <Replay onClick={replay} />
    </>
  );
}

/**
 * Recta numérica con un corte: desde 543 un salto redondo de 400 hasta 943,
 * y un saltito de vuelta de 14 hasta 929. El tramo final está ampliado.
 */
function CompLine() {
  const { go, replay, n } = useReplay(250);
  const x543 = 40, x943 = 277.5, x929 = 242.5; // 915 a 960 ampliado a 2,5 px por unidad
  const big = `M ${x543} 74 Q ${(x543 + x943) / 2} -6 ${x943} 74`;
  const back = `M ${x943} 86 Q ${(x943 + x929) / 2} 112 ${x929} 86`;
  return (
    <>
      <svg key={n} className="nline" viewBox="0 0 340 140" role="img" aria-label="543 más 400 es 943, menos 14 es 929">
        <line x1="20" y1="80" x2="140" y2="80" className="axis" />
        <line x1="160" y1="80" x2="320" y2="80" className="axis" />
        <line x1="136" y1="88" x2="144" y2="72" className="tick" />
        <line x1="156" y1="88" x2="164" y2="72" className="tick" />
        <circle cx={x543} cy="80" r="6" className="dot" style={fade(go, 0)} />
        <text x={x543} y="106" textAnchor="middle" className="lbl">543</text>
        <path d={big} className="jump" style={draw(go, 320, 0.4, 0.9)} />
        <text x={(x543 + x943) / 2} y="24" textAnchor="middle" className="lbl strong" style={fade(go, 0.9)}>+ 400</text>
        <circle cx={x943} cy="80" r="6" className="dot" style={fade(go, 1.3)} />
        <text x={x943 + 8} y="66" className="lbl" style={fade(go, 1.4)}>943</text>
        <path d={back} className="jump acc" style={draw(go, 60, 1.8, 0.5)} />
        <text x={x943 + 6} y="114" className="lbl acc" style={fade(go, 2.1)}>− 14</text>
        <circle cx={x929} cy="80" r="7" className="dot good" style={fade(go, 2.4)} />
        <text x={x929} y="124" textAnchor="middle" className="lbl good" style={fade(go, 2.5)}>929</text>
      </svg>
      <Replay onClick={replay} />
    </>
  );
}

/** Restar: 783 − 309 = 483 − 9 = 474 · 783 − 297 = 483 + 3 = 486. */
function CompRule() {
  const { go, replay, n } = useReplay(200);
  const step = { fontSize: 15, fontFamily: "var(--body)", fontWeight: 700, color: "var(--ink-3)", whiteSpace: "nowrap" } as const;
  return (
    <>
      <div key={n} className="num" style={{ display: "flex", gap: 16, justifyContent: "center", width: "100%" }}>
        <div className="mini">
          <span className="eyebrow" style={rise(go, 0)}>783 − 309</span>
          <span style={{ ...step, ...rise(go, 0.3) }}>783 − 300 = 483</span>
          <div className="mini-line" style={rise(go, 0.8)}>483 <span style={ACC}>− 9</span></div>
          <div className="mini-line" style={{ ...GOOD, ...rise(go, 1.4) }}>474</div>
        </div>
        <i className="vsep" style={fade(go, 1.6)} />
        <div className="mini">
          <span className="eyebrow" style={rise(go, 1.7)}>783 − 297</span>
          <span style={{ ...step, ...rise(go, 2.0) }}>783 − 300 = 483</span>
          <div className="mini-line" style={rise(go, 2.5)}>483 <span style={ACC}>+ 3</span></div>
          <div className="mini-line" style={{ ...GOOD, ...rise(go, 3.1) }}>486</div>
        </div>
      </div>
      <Replay onClick={replay} />
    </>
  );
}

// ---------------------------------------------------------------- complemento

/** Resta en columnas: fila de arriba, fila de abajo y resultado; cada columna aparece por turno. */
function Columns({ go, top, sub, res, at = 0.3, gap = 0.55 }: { go: boolean; top: string[]; sub: string[]; res: string[]; at?: number; gap?: number }) {
  const cols = top.length;
  return (
    <div className="ccols num" style={{ gridTemplateColumns: `28px repeat(${cols}, 48px)` }}>
      <span />
      {top.map((t, k) => <span key={`t${k}`} style={{ ...(t === "10" ? ACC : {}), ...rise(go, at + k * gap) }}>{t}</span>)}
      <span className="muted" style={fade(go, at)}>−</span>
      {sub.map((t, k) => <span key={`s${k}`} style={rise(go, at + k * gap + 0.15)}>{t}</span>)}
      <i className="rule" style={{ gridColumn: `1 / ${cols + 2}`, ...fade(go, at + 0.1) }} />
      <span />
      {res.map((t, k) => <span key={`r${k}`} style={{ ...GOOD, ...rise(go, at + k * gap + 0.35) }}>{t}</span>)}
    </div>
  );
}

/** 1.000 − 384: 9 − 3, 9 − 8, 10 − 4 → 616. */
function CmpHook() {
  const { go, replay, n } = useReplay(250);
  return (
    <>
      <div key={n} style={{ ...COL, gap: 12 }}>
        <span className="eyebrow" style={rise(go, 0)}>1.000 − 384</span>
        <Columns go={go} top={["9", "9", "10"]} sub={["3", "8", "4"]} res={["6", "1", "6"]} />
        <span className="small muted" style={fade(go, 2.2)}>Ninguna columna pide prestado</span>
      </div>
      <Replay onClick={replay} />
    </>
  );
}

/** 1.000 = 999 + 1: 999 − 384 = 615 sin pedir prestado, y el 1 vuelve al final: 616. */
function CmpWhy() {
  const { go, replay, n } = useReplay(250);
  return (
    <>
      <div key={n} style={{ ...COL, gap: 10 }}>
        <span className="eyebrow" style={rise(go, 0)}>1.000 = 999 + 1</span>
        <Columns go={go} top={["9", "9", "9"]} sub={["3", "8", "4"]} res={["6", "1", "5"]} gap={0.45} />
        <div className="num" style={{ ...BIG, ...rise(go, 2.0) }}>
          <span>615</span><span style={ACC}>+ 1</span><span className="muted">=</span><span style={GOOD}>616</span>
        </div>
      </div>
      <Replay onClick={replay} />
    </>
  );
}

/** 1.000 − 470 = 530 (los ceros quedan) · el vuelto de $10.000 por $3.740 = $6.260. */
function CmpRule() {
  const { go, replay, n } = useReplay(200);
  const step = { fontSize: 17, fontFamily: "var(--body)", fontWeight: 700, color: "var(--ink-3)", whiteSpace: "nowrap" } as const;
  return (
    <>
      <div key={n} className="num" style={{ ...COL, gap: 16, width: "100%" }}>
        <div className="mini">
          <span className="eyebrow" style={rise(go, 0)}>1.000 − 470</span>
          <span style={{ ...step, ...rise(go, 0.3) }}>9 − 4 · <span style={ACC}>10 − 7</span> · 0 queda</span>
          <div className="mini-line" style={{ ...GOOD, ...rise(go, 0.9) }}>530</div>
        </div>
        <i className="sep" style={fade(go, 1.2)} />
        <div className="mini">
          <span className="eyebrow" style={rise(go, 1.3)}>Vuelto de $10.000 por $3.740</span>
          <span style={{ ...step, ...rise(go, 1.6) }}>9 − 3 · 9 − 7 · <span style={ACC}>10 − 4</span> · 0 queda</span>
          <div className="mini-line" style={{ ...GOOD, ...rise(go, 2.2) }}>$6.260</div>
        </div>
      </div>
      <Replay onClick={replay} />
    </>
  );
}

// ---------------------------------------------------------------- distributiva de izquierda a derecha

/** 86 × 7: 560 primero (ya sabes que son unos 600), después 42 → 602. */
function DistHook() {
  const { go, replay, n } = useReplay(250);
  return (
    <>
      <div key={n} className="num" style={{ ...COL, gap: 10 }}>
        <span className="eyebrow" style={rise(go, 0)}>86 × 7</span>
        <div style={{ ...BIG, ...rise(go, 0.3) }}><span style={ACC}>80 × 7</span><span className="muted">=</span><span>560</span></div>
        <span className="small muted" style={fade(go, 0.9)}>ya sabes que son unos 600</span>
        <div style={{ ...BIG, ...rise(go, 1.5) }}><span>6 × 7</span><span className="muted">=</span><span>42</span></div>
        <span style={{ fontSize: 50, ...GOOD, ...rise(go, 2.2) }}>602</span>
      </div>
      <Replay onClick={replay} />
    </>
  );
}

/** El rectángulo de 86 × 7 partido en 80 y 6: 560 + 42 = 602. */
function DistArea() {
  const { go, replay, n } = useReplay(300);
  const W = 280, H = 100, cut = (80 / 86) * W; // 260,5
  return (
    <>
      <svg key={n} className="area wide" viewBox="-30 -30 330 210" role="img" aria-label="86 por 7 es 80 por 7 más 6 por 7, 560 más 42, 602">
        <rect x="0" y="0" width={cut} height={H} className="sq" style={fade(go, 0)} />
        <rect x={cut} y="0" width={W - cut} height={H} className="strip" style={fade(go, 1.4)} />
        <line x1={cut} y1="-6" x2={cut} y2={H + 6} className="cut" style={draw(go, 112, 0.5, 0.6)} />
        <text x={cut / 2} y="-10" textAnchor="middle" className="lbl" style={fade(go, 0.6)}>80</text>
        <text x={cut + (W - cut) / 2} y="-10" textAnchor="middle" className="lbl acc" style={fade(go, 0.6)}>6</text>
        <text x="-10" y={H / 2 + 6} textAnchor="end" className="lbl">7</text>
        <text x={cut / 2} y={H / 2 - 2} textAnchor="middle" className="lbl big" style={fade(go, 1.0)}>80 × 7</text>
        <text x={cut / 2} y={H / 2 + 22} textAnchor="middle" className="lbl" style={fade(go, 1.1)}>= 560</text>
        <text x={cut + (W - cut) / 2} y={H + 24} textAnchor="middle" className="lbl acc" style={fade(go, 1.6)}>42</text>
        <text x={W / 2} y={H + 62} textAnchor="middle" className="lbl big good" style={fade(go, 2.2)}>560 + 42 = 602</text>
      </svg>
      <Replay onClick={replay} />
    </>
  );
}

/** 64 × 42 a escala: una franja de 64 × 40 = 2.560 y una delgada de 64 × 2 = 128. */
function DistRule() {
  const { go, replay, n } = useReplay(300);
  const u = 4, W = 64 * u, H1 = 40 * u, H2 = 2 * u; // 256 × 160 + 8
  return (
    <>
      <svg key={n} className="area" viewBox="-34 -28 300 262" role="img" aria-label="64 por 42 es 64 por 40 más 64 por 2, 2.560 más 128, 2.688">
        <rect x="0" y="0" width={W} height={H1} className="sq" style={fade(go, 0)} />
        <rect x="0" y={H1} width={W} height={H2} className="strip" style={fade(go, 1.4)} />
        <line x1="-6" y1={H1} x2={W + 6} y2={H1} className="cut" style={draw(go, 270, 0.5, 0.6)} />
        <text x={W / 2} y="-10" textAnchor="middle" className="lbl">64</text>
        <text x="-10" y={H1 / 2 + 6} textAnchor="end" className="lbl" style={fade(go, 0.6)}>40</text>
        <text x="-10" y={H1 + 7} textAnchor="end" className="lbl acc" style={fade(go, 0.6)}>2</text>
        <text x={W / 2} y={H1 / 2 - 4} textAnchor="middle" className="lbl big" style={fade(go, 1.0)}>64 × 40</text>
        <text x={W / 2} y={H1 / 2 + 20} textAnchor="middle" className="lbl" style={fade(go, 1.1)}>= 2.560</text>
        <text x={W / 2} y={H1 + H2 + 24} textAnchor="middle" className="lbl acc" style={fade(go, 1.6)}>64 × 2 = 128</text>
        <text x={W / 2} y={H1 + H2 + 58} textAnchor="middle" className="lbl big good" style={fade(go, 2.2)}>2.560 + 128 = 2.688</text>
      </svg>
      <Replay onClick={replay} />
    </>
  );
}

export const METODOS_VISUALS: Record<string, () => ReactElement> = {
  "comp-hook": CompHook,
  "comp-line": CompLine,
  "comp-rule": CompRule,
  "cmp-hook": CmpHook,
  "cmp-why": CmpWhy,
  "cmp-rule": CmpRule,
  "dist-hook": DistHook,
  "dist-area": DistArea,
  "dist-rule": DistRule,
};
