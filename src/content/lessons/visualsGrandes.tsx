// Visuales animados de Grandes ligas (hito 5·1): cuadrados de 2, 3 y 4 cifras (arriba-abajo) y multiplicación cruzada.
// Todas las cuentas que aparecen acá están verificadas en tests/grandes.test.ts.
import { type CSSProperties, type ReactElement, useEffect, useState } from "react";
import { fmt } from "../../core/facts";
import { crossColumns, upDown } from "../../core/grandes";
import { ACC, GOOD, Replay, fade, rise, useReplay } from "./kit";

const COL = { display: "flex", flexDirection: "column", alignItems: "center" } as const;
const ROW = { fontSize: 28, display: "flex", gap: 9, alignItems: "baseline", justifyContent: "center", whiteSpace: "nowrap" } as const;
const NOTE = { fontSize: 14.5, fontFamily: "var(--body)", fontWeight: 700, color: "var(--ink-3)", whiteSpace: "nowrap" } as const;

/** Trazo que se dibuja de punta a punta (largo aproximado `len`). */
const draw = (go: boolean, len: number, d: number, dur = 0.5): CSSProperties => ({
  strokeDasharray: len, strokeDashoffset: go ? 0 : len, transition: `stroke-dashoffset ${dur}s var(--ease) ${d}s`,
});

/** `on` pasa a true `ms` después de que parte la animación. */
function useLater(go: boolean, n: number, ms: number) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    setOn(false);
    if (!go) return;
    const t = setTimeout(() => setOn(true), ms);
    return () => clearTimeout(t);
  }, [go, n, ms]);
  return on;
}

/** Paso que avanza de 0 a `max` cada `every` ms desde que parte la animación (−1 antes). */
function useStep(go: boolean, n: number, max: number, every: number, start = 0) {
  const [k, setK] = useState(-1);
  useEffect(() => {
    setK(-1);
    if (!go) return;
    const ts = Array.from({ length: max + 1 }, (_, i) => setTimeout(() => setK(i), start + i * every));
    return () => ts.forEach(clearTimeout);
  }, [go, n, max, every, start]);
  return k;
}

// ---------------------------------------------------------------- arriba-abajo: el gancho en la recta

/**
 * n en la recta, a d del redondo: sube (o baja) al redondo y baja (o sube) lo mismo hasta el otro factor.
 * Después, el producto redondo, la sobra al cuadrado y el resultado.
 */
function UpDownHook({ n, base, note }: { n: number; base: number; note?: string }) {
  const { go, replay, n: k } = useReplay(250);
  const u = upDown(n, base);
  const lo = Math.min(u.round, u.other) - 1, hi = Math.max(u.round, u.other) + 1;
  const x = (v: number) => 20 + ((v - lo) / (hi - lo)) * 300;
  const ticks = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
  return (
    <>
      <div key={k} style={{ ...COL, gap: 8, width: "100%" }}>
        <span className="eyebrow" style={rise(go, 0)}>{fmt(n)}²</span>
        <svg className="nline" viewBox="0 0 340 100" role="img" aria-label={`${fmt(n)} está a ${u.d} de ${fmt(u.round)}: ${fmt(u.round)} y ${fmt(u.other)}`}>
          <line x1={x(lo)} y1="54" x2={x(hi)} y2="54" className="axis" />
          {ticks.map((v) => <line key={v} x1={x(v)} y1={v === u.round ? 44 : 49} x2={x(v)} y2={v === u.round ? 64 : 59} className="tick" />)}
          <path d={`M ${x(n)} 44 Q ${(x(n) + x(u.round)) / 2} 14 ${x(u.round)} 44`} className="jump acc" style={draw(go, 100, 0.5)} />
          <path d={`M ${x(n)} 44 Q ${(x(n) + x(u.other)) / 2} 14 ${x(u.other)} 44`} className="jump" style={draw(go, 100, 1.1)} />
          <text x={(x(n) + x(u.round)) / 2} y="20" textAnchor="middle" className="lbl acc" style={fade(go, 0.8)}>{u.up ? "+" : "−"}{u.d}</text>
          <text x={(x(n) + x(u.other)) / 2} y="20" textAnchor="middle" className="lbl" style={fade(go, 1.4)}>{u.up ? "−" : "+"}{u.d}</text>
          <circle cx={x(n)} cy="54" r="6" className="dot" />
          <circle cx={x(u.round)} cy="54" r="6" className="dot good" style={fade(go, 0.9)} />
          <circle cx={x(u.other)} cy="54" r="6" className="dot" style={fade(go, 1.5)} />
          <text x={x(u.other)} y="90" textAnchor="middle" className="lbl strong" style={fade(go, 1.5)}>{fmt(u.other)}</text>
          <text x={x(n)} y="90" textAnchor="middle" className="lbl">{fmt(n)}</text>
          <text x={x(u.round)} y="90" textAnchor="middle" className="lbl acc" style={fade(go, 0.9)}>{fmt(u.round)}</text>
        </svg>
        <div className="num" style={{ ...ROW, ...rise(go, 2.0) }}><span style={ACC}>{fmt(u.round)}</span><span className="muted">×</span><span>{fmt(u.other)}</span><span className="muted">=</span><span>{fmt(u.prod)}</span></div>
        {note && <span style={{ ...NOTE, ...rise(go, 2.4) }}>{note}</span>}
        <div className="num" style={{ ...ROW, ...rise(go, 3.0) }}><span className="muted">+</span><span style={ACC}>{u.d}²</span><span className="muted">=</span><span>{fmt(u.d2)}</span></div>
        <span className="num" style={{ fontSize: 50, ...GOOD, ...rise(go, 3.7) }}>{fmt(n * n)}</span>
      </div>
      <Replay onClick={replay} />
    </>
  );
}

// ---------------------------------------------------------------- arriba-abajo: la franja que se corta y se pega

/**
 * El cuadrado de n de lado (`px` por unidad; la franja, con un grosor mínimo de 26 px para que se vea). Se corta una franja de d y se pega al costado:
 * queda el rectángulo redondo (redondo × otro) y sobresale una esquina de d × d.
 * Si se sube (48 → 50), la franja sale de abajo y va a la derecha; si se baja (314 → 300), sale de la derecha y va abajo.
 */
function UpDownArea({ n, base, px }: { n: number; base: number; px: number }) {
  const { go, replay, n: k } = useReplay(300);
  const moved = useLater(go, k, 1900);
  const u = upDown(n, base);
  const S = n * px, T = Math.max(u.d * px, 26);
  // franja antes y su movimiento (centro a centro, girando 90°)
  const strip = u.up
    ? { x: 0, y: S - T, w: S, h: T, dx: S / 2 + T / 2, dy: -S / 2 + T / 2 }
    : { x: S - T, y: 0, w: T, h: S, dx: -S / 2 + T / 2, dy: S / 2 + T / 2 };
  const W = u.up ? S + T : S - T, H = u.up ? S - T : S + T; // el rectángulo redondo
  const corner = u.up ? { x: S, y: S - T } : { x: S - T, y: S };
  const vb = `-44 -30 ${S + T + 110} ${S + T + 140}`;
  return (
    <>
      <svg key={k} className="area" viewBox={vb} role="img" aria-label={`${fmt(n)} al cuadrado es ${fmt(u.round)} por ${fmt(u.other)} más ${u.d} por ${u.d}: ${fmt(n * n)}`}>
        {/* lo que queda del cuadrado: la franja se pinta aparte */}
        <rect x="0" y="0" width={u.up ? S : S - T} height={u.up ? S - T : S} className="sq" style={fade(go, 0)} />
        <rect
          x={strip.x} y={strip.y} width={strip.w} height={strip.h} className="strip"
          style={{
            opacity: go ? 1 : 0, transformBox: "fill-box", transformOrigin: "center",
            transform: moved ? `translate(${strip.dx}px, ${strip.dy}px) rotate(90deg)` : "none",
            transition: "opacity .4s, transform 1.1s var(--ease)",
          }}
        />
        {u.up
          ? <line x1="-6" y1={S - T} x2={S + 6} y2={S - T} className="cut" style={{ ...draw(go, S + 12, 0.6), ...fade(!moved, 0) }} />
          : <line x1={S - T} y1="-6" x2={S - T} y2={S + 6} className="cut" style={{ ...draw(go, S + 12, 0.6), ...fade(!moved, 0) }} />}
        {/* antes: el cuadrado de n */}
        <text x={S / 2} y="-10" textAnchor="middle" className="lbl" style={fade(go && !moved, 0.2)}>{fmt(n)}</text>
        <text x="-10" y={S / 2 + 6} textAnchor="end" className="lbl" style={fade(go && !moved, 0.2)}>{fmt(n)}</text>
        <text x={S / 2} y={S / 2 + 8} textAnchor="middle" className="lbl big" style={fade(go && !moved, 0.3)}>{fmt(n)}²</text>
        {u.up
          ? <text x={S + 10} y={S - T / 2 + 5} className="lbl acc" style={fade(go && !moved, 0.9)}>{u.d}</text>
          : <text x={S - T / 2} y={S + 20} textAnchor="middle" className="lbl acc" style={fade(go && !moved, 0.9)}>{u.d}</text>}
        {/* después: el rectángulo redondo y la esquina */}
        <rect x="0" y="0" width={W} height={H} className="outline" style={fade(moved, 1.0)} />
        <rect x={corner.x} y={corner.y} width={T} height={T} className="corner" style={fade(moved, 1.2)} />
        <circle cx={corner.x + T / 2} cy={corner.y + T / 2} r={Math.max(9, T * 0.9)} className="ring" style={fade(moved, 1.3)} />
        <text x={W / 2} y="-10" textAnchor="middle" className="lbl acc" style={fade(moved, 1.0)}>{fmt(u.round)}</text>
        <text x="-10" y={H / 2 + 6} textAnchor="end" className="lbl" style={fade(moved, 1.0)}>{fmt(u.other)}</text>
        <text x={W / 2} y={H / 2 - 2} textAnchor="middle" className="lbl big" style={fade(moved, 1.2)}>{fmt(u.round)} × {fmt(u.other)}</text>
        <text x={W / 2} y={H / 2 + 22} textAnchor="middle" className="lbl" style={fade(moved, 1.3)}>= {fmt(u.prod)}</text>
        <text x={corner.x + T + 8} y={corner.y + T + 18} className="lbl good" style={fade(moved, 1.5)}>+ {u.d} × {u.d}</text>
        <text x={(S + T) / 2 - 10} y={S + T + 52} textAnchor="middle" className="lbl strong" style={fade(moved, 1.9)}>{fmt(n)}² = {fmt(u.round)} × {fmt(u.other)} + {u.d}²</text>
        <text x={(S + T) / 2 - 10} y={S + T + 88} textAnchor="middle" className="lbl big good" style={fade(moved, 2.4)}>{fmt(u.prod)} + {fmt(u.d2)} = {fmt(n * n)}</text>
      </svg>
      <Replay onClick={replay} />
    </>
  );
}

// ---------------------------------------------------------------- tarjetas de la regla

interface Card {
  head: string;
  how: string;
  line: [string, string];
  note?: string;
  total: string;
}

/** Dos ejemplos de la regla, uno sobre otro: cómo se arma, los dos parciales y el total. */
function TwoCards({ cards }: { cards: [Card, Card] }) {
  const { go, replay, n } = useReplay(200);
  return (
    <>
      <div key={n} className="num" style={{ ...COL, gap: 14, width: "100%" }}>
        {cards.map((c, i) => {
          const t = i * 2.2;
          return (
            <div key={c.head} style={{ display: "contents" }}>
              {i > 0 && <i className="sep" style={fade(go, t - 0.3)} />}
              <div className="mini">
                <span className="eyebrow" style={rise(go, t)}>{c.head}</span>
                <span style={{ ...NOTE, ...rise(go, t + 0.3) }}>{c.how}</span>
                <div className="mini-line" style={{ fontSize: 28, ...rise(go, t + 0.9) }}>{c.line[0]} <span className="muted">+</span> <span style={ACC}>{c.line[1]}</span></div>
                {c.note && <span style={{ ...NOTE, fontWeight: 600, ...rise(go, t + 1.2) }}>{c.note}</span>}
                <div className="mini-line" style={{ ...GOOD, ...rise(go, t + 1.5) }}>{c.total}</div>
              </div>
            </div>
          );
        })}
      </div>
      <Replay onClick={replay} />
    </>
  );
}

/** Cuadrados de 2 cifras: baja (64² = 60 × 68 + 16) y sube (87² = 90 × 84 + 9). */
const Sq2Rule = () => (
  <TwoCards cards={[
    { head: "64² · termina en 4, baja", how: "60 × 68 + 4²", line: ["4.080", "16"], total: "4.096" },
    { head: "87² · termina en 7, sube", how: "90 × 84 + 3²", line: ["7.560", "9"], total: "7.569" },
  ]} />
);

/** Cuadrados de 3 cifras: sobra de 2 cifras (347²) y subir al mil (962²). */
const Sq3Rule = () => (
  <TwoCards cards={[
    { head: "347² · sobran 47", how: "300 × 394 + 47²", line: ["118.200", "2.209"], note: "47² = 50 × 44 + 9", total: "120.409" },
    { head: "962² · faltan 38 para el mil", how: "1.000 × 924 + 38²", line: ["924.000", "1.444"], note: "38² = 40 × 36 + 4", total: "925.444" },
  ]} />
);

// ---------------------------------------------------------------- cuadrados de 4 cifras

/** 4.013² = 4.000 × 4.026 + 13²: una cifra por un número de 4, tres ceros y una tabla. */
function Sq4Hook() {
  const { go, replay, n } = useReplay(250);
  return (
    <>
      <div key={n} className="num" style={{ ...COL, gap: 10, width: "100%" }}>
        <span className="eyebrow" style={rise(go, 0)}>4.013²</span>
        <span style={{ ...NOTE, ...rise(go, 0.3) }}>baja 13 a 4.000 · sube 13 a 4.026</span>
        <div style={{ ...ROW, ...rise(go, 1.0) }}><span style={ACC}>4</span><span className="muted">×</span><span>4.026</span><span className="muted">=</span><span>16.104</span></div>
        <span style={{ ...NOTE, ...rise(go, 1.5) }}>con tres ceros</span>
        <div style={{ ...ROW, ...rise(go, 1.9) }}><span>16.104.<span style={ACC}>000</span></span></div>
        <div style={{ ...ROW, ...rise(go, 2.7) }}><span className="muted">+</span><span style={ACC}>13²</span><span className="muted">=</span><span>169</span></div>
        <span style={{ fontSize: 44, ...GOOD, ...rise(go, 3.4) }}>16.104.169</span>
      </div>
      <Replay onClick={replay} />
    </>
  );
}

/**
 * Muñecas rusas: 2.347² = 2.000 × 2.694 + 347² · 347² = 300 × 394 + 47² · 47² = 50 × 44 + 9.
 * Las cajas se abren de afuera hacia adentro y los resultados vuelven de adentro hacia afuera.
 */
function Sq4Nest() {
  const { go, replay, n } = useReplay(250);
  const back = useLater(go, n, 2600);
  return (
    <>
      <div key={n} className="nest num" style={fade(go, 0)}>
        <div className="nest-box l1">
          <span className="nest-tag">2.347²</span>
          <div className="nest-row" style={rise(go, 0.3)}>2.000 × 2.694 <span className="muted">=</span> 5.388.000</div>
          <div className="nest-plus" style={rise(go, 0.7)}>
            <span className="muted">+</span>
            <div className="nest-box l2">
              <span className="nest-tag">347²</span>
              <div className="nest-row" style={rise(go, 1.0)}>300 × 394 <span className="muted">=</span> 118.200</div>
              <div className="nest-plus" style={rise(go, 1.4)}>
                <span className="muted">+</span>
                <div className="nest-box l3">
                  <span className="nest-tag">47²</span>
                  <div className="nest-row" style={rise(go, 1.8)}>50 × 44 + 9</div>
                  <div className="nest-res" style={rise(back, 0)}>= 2.209</div>
                </div>
              </div>
              <div className="nest-res" style={rise(back, 0.7)}>= 118.200 + 2.209 = 120.409</div>
            </div>
          </div>
          <div className="nest-res big" style={rise(back, 1.4)}>= 5.508.409</div>
        </div>
      </div>
      <Replay onClick={replay} />
    </>
  );
}

/** 2.847² sube al mil de arriba: 3.000 × 2.694 + 153², y 153² = 100 × 206 + 53². Los parciales en orden, como en la pizarra. */
function Sq4Rule() {
  const { go, replay, n } = useReplay(250);
  const rows: [string, string, boolean][] = [
    ["3.000 × 2.694", "8.082.000", false],
    ["100 × 206", "20.600", true],
    ["53²", "2.809", true],
    ["153²", "23.409", false],
  ];
  return (
    <>
      <div key={n} className="num" style={{ ...COL, gap: 10, width: "100%", paddingBottom: 34 }}>
        <span className="eyebrow" style={rise(go, 0)}>2.847² · faltan 153 para 3.000</span>
        <span style={{ ...NOTE, ...rise(go, 0.3) }}>sube 153 a 3.000 · baja 153 a 2.694</span>
        <div className="gl-rows">
          {rows.map(([l, v, inner], i) => (
            <div key={l} className={`gl-row${inner ? " inner" : ""}`} style={rise(go, 0.9 + i * 0.6)}>
              <span className="gl-l">{l}</span><span className="muted">=</span><span className="gl-v">{v}</span>
            </div>
          ))}
        </div>
        <div style={{ ...ROW, fontSize: 24, ...rise(go, 3.6) }}><span>8.082.000</span><span className="muted">+</span><span style={ACC}>23.409</span></div>
        <span style={{ fontSize: 40, ...GOOD, ...rise(go, 4.2) }}>8.105.409</span>
      </div>
      <Replay onClick={replay} />
    </>
  );
}

// ---------------------------------------------------------------- multiplicación cruzada

/** 63 × 86: arriba (6 × 8), en cruz (6 × 6 + 3 × 8) y abajo (3 × 6) → 48 · 60 · 18 → 48, 540, 5.418. */
function CruzHook() {
  const { go, replay, n } = useReplay(250);
  const cols = crossColumns(63, 86);
  const xs = [118, 192]; // cifras
  const out = [70, 155, 240]; // columnas
  return (
    <>
      <div key={n} style={{ ...COL, gap: 6, width: "100%" }}>
        <svg className="nik" viewBox="0 0 310 214" role="img" aria-label="63 por 86: 6 por 8 es 48; 6 por 6 más 3 por 8 es 60; 3 por 6 es 18; 5.418">
          <text x={xs[0]} y="52" textAnchor="middle" className="vk">6</text>
          <text x={xs[1]} y="52" textAnchor="middle" className="vk">3</text>
          <text x={xs[0]} y="128" textAnchor="middle" className="vk">8</text>
          <text x={xs[1]} y="128" textAnchor="middle" className="vk">6</text>
          <text x="40" y="128" textAnchor="middle" className="vk muted">×</text>
          {/* arriba */}
          <line x1={xs[0]} y1="62" x2={xs[0]} y2="96" className="xline" style={draw(go, 40, 0.5)} />
          {/* en cruz */}
          <line x1={xs[0] + 8} y1="62" x2={xs[1] - 8} y2="96" className="xline" style={draw(go, 90, 1.5)} />
          <line x1={xs[1] - 8} y1="62" x2={xs[0] + 8} y2="96" className="xline" style={draw(go, 90, 1.5)} />
          {/* abajo */}
          <line x1={xs[1]} y1="62" x2={xs[1]} y2="96" className="xline" style={draw(go, 40, 2.6)} />
          <line x1="24" y1="146" x2="286" y2="146" className="hrule" style={fade(go, 0.3)} />
          {cols.map((c, i) => (
            <g key={i} style={fade(go, [0.9, 2.0, 3.0][i])}>
              <text x={out[i]} y="186" textAnchor="middle" className="vk strong" style={{ fontSize: 32 }}>{c.value}</text>
              <text x={out[i]} y="208" textAnchor="middle" className="lbl small">{c.label}</text>
            </g>
          ))}
        </svg>
        <div className="gl-run num">
          {cols.map((c, i) => (
            <span key={i} style={rise(go, 3.6 + i * 0.5)} className={i === cols.length - 1 ? "last" : ""}>
              {i > 0 && <i className="muted">→</i>}{fmt(c.total)}
            </span>
          ))}
        </div>
      </div>
      <Replay onClick={replay} />
    </>
  );
}

/** La grilla de 63 × 86 con su valor: 4.800 (centenas), 360 y 240 (decenas, una diagonal) y 18 (unidades). */
function CruzGrid() {
  const { go, replay, n } = useReplay(250);
  const W = [150, 76], H = [96, 50], X0 = 46, Y0 = 30;
  const cells = [
    { r: 0, c: 0, v: "4.800", cls: "" },
    { r: 0, c: 1, v: "360", cls: "acc" },
    { r: 1, c: 0, v: "240", cls: "acc" },
    { r: 1, c: 1, v: "18", cls: "good" },
  ];
  const xOf = (c: number) => X0 + (c ? W[0] : 0), yOf = (r: number) => Y0 + (r ? H[0] : 0);
  return (
    <>
      <div key={n} style={{ ...COL, gap: 6, width: "100%" }}>
        <svg className="area wide" viewBox="0 0 300 272" role="img" aria-label="60 por 80 es 4.800; 60 por 6 es 360 y 3 por 80 es 240, juntos 600; 3 por 6 es 18; total 5.418">
          <text x={X0 + W[0] / 2} y={Y0 - 10} textAnchor="middle" className="lbl strong">80</text>
          <text x={X0 + W[0] + W[1] / 2} y={Y0 - 10} textAnchor="middle" className="lbl strong">6</text>
          <text x={X0 - 10} y={Y0 + H[0] / 2 + 6} textAnchor="end" className="lbl strong">60</text>
          <text x={X0 - 10} y={Y0 + H[0] + H[1] / 2 + 6} textAnchor="end" className="lbl strong">3</text>
          {cells.map((c, i) => (
            <g key={i} style={fade(go, 0.4 + i * 0.5)}>
              <rect x={xOf(c.c)} y={yOf(c.r)} width={W[c.c]} height={H[c.r]} className={`gl-cellr ${c.cls}`} />
              <text x={xOf(c.c) + W[c.c] / 2} y={yOf(c.r) + H[c.r] / 2 + 7} textAnchor="middle" className={`lbl big${c.cls ? ` ${c.cls}` : ""}`}>{c.v}</text>
            </g>
          ))}
          {/* leyenda: un color por lugar; los dos cruces comparten el de las decenas */}
          <text x="58" y={Y0 + H[0] + H[1] + 32} textAnchor="middle" className="lbl strong" style={fade(go, 2.6)}>4.800</text>
          <text x="58" y={Y0 + H[0] + H[1] + 50} textAnchor="middle" className="lbl small" style={fade(go, 2.6)}>centenas</text>
          <text x="150" y={Y0 + H[0] + H[1] + 32} textAnchor="middle" className="lbl acc" style={fade(go, 3.0)}>360 + 240 = 600</text>
          <text x="150" y={Y0 + H[0] + H[1] + 50} textAnchor="middle" className="lbl small" style={fade(go, 3.0)}>decenas</text>
          <text x="250" y={Y0 + H[0] + H[1] + 32} textAnchor="middle" className="lbl good" style={fade(go, 3.4)}>18</text>
          <text x="250" y={Y0 + H[0] + H[1] + 50} textAnchor="middle" className="lbl small" style={fade(go, 3.4)}>unidades</text>
          <text x="150" y="258" textAnchor="middle" className="lbl big good" style={fade(go, 4.0)}>4.800 + 600 + 18 = 5.418</text>
        </svg>
      </div>
      <Replay onClick={replay} />
    </>
  );
}

/**
 * 847 × 326: la grilla de 9 productos de cifras. Cada diagonal se enciende y su suma baja a su columna:
 * 24 · 28 · 77 · 38 · 42; el total que se lleva en la cabeza crece: 24, 268, 2.757, 27.608, 276.122.
 */
function CruzRule() {
  const { go, replay, n } = useReplay(250);
  const a = [8, 4, 7], b = [3, 2, 6];
  const cols = crossColumns(847, 326);
  const k = useStep(go, n, 4, 1300, 700);
  return (
    <>
      <div key={n} className="num" style={{ ...COL, gap: 12, width: "100%", paddingBottom: 30 }}>
        <span className="eyebrow" style={rise(go, 0)}>847 × 326 · cada diagonal es una columna</span>
        <div className="gl-grid" style={fade(go, 0.2)}>
          <span className="gl-h corner">×</span>
          {b.map((d, j) => <span key={`h${j}`} className="gl-h">{d}</span>)}
          {a.map((x, i) => (
            <div key={`r${i}`} style={{ display: "contents" }}>
              <span className="gl-h">{x}</span>
              {b.map((y, j) => {
                const diag = i + j;
                const cls = diag === k ? " on" : diag < k ? " done" : "";
                return <span key={j} className={`gl-cell${cls}`}>{x * y}</span>;
              })}
            </div>
          ))}
        </div>
        <div className="gl-cols">
          {cols.map((c, i) => <span key={i} className={i === k ? "on" : i < k ? "done" : ""}>{i <= k ? c.value : "·"}</span>)}
        </div>
        <div className="gl-total" aria-live="polite">
          <span className="muted">en tu cabeza</span>
          <span className={k === 4 ? "good" : ""}>{k >= 0 ? fmt(cols[k].total) : "·"}</span>
        </div>
      </div>
      <Replay onClick={replay} />
    </>
  );
}

export const GRANDES_VISUALS: Record<string, () => ReactElement> = {
  "sq2-hook": () => <UpDownHook n={48} base={10} />,
  "sq2-area": () => <UpDownArea n={48} base={10} px={4} />,
  "sq2-rule": Sq2Rule,
  "sq3-hook": () => <UpDownHook n={297} base={100} note="3 × 294 = 882, con dos ceros" />,
  "sq3-area": () => <UpDownArea n={314} base={100} px={0.6} />,
  "sq3-rule": Sq3Rule,
  "sq4-hook": Sq4Hook,
  "sq4-nest": Sq4Nest,
  "sq4-rule": Sq4Rule,
  "cruz-hook": CruzHook,
  "cruz-grid": CruzGrid,
  "cruz-rule": CruzRule,
};
