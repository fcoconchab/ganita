// El porqué de una ruta, dibujado con los números de tu cuenta. Los datos vienen de src/core/tucuenta.ts (Pic).
import type { ReactNode } from "react";
import { draw } from "../content/lessons/visualsCuentas";
import { Replay, fade, rise, useReplay } from "../content/lessons/kit";
import { fmt } from "../core/facts";
import type { Pic, Seg } from "../core/tucuenta";

type Of<K extends Pic["kind"]> = Extract<Pic, { kind: K }>;
interface Go { go: boolean }

/** Tamaños para dibujar: respetan el orden pero achican las diferencias, para que lo chico también se lea. */
function sizes(vs: number[], total: number, min: number, minus: boolean[] = []): number[] {
  const w = vs.map((v, k) => Math.sqrt(v) * (minus[k] ? 0.8 : 1)), s = w.reduce((a, b) => a + b, 0);
  const small = w.map((x) => (x / s) * total < min), left = total - small.filter(Boolean).length * min;
  const big = w.reduce((a, x, k) => a + (small[k] ? 0 : x), 0);
  return w.map((x, k) => (small[k] ? min : (x / big) * left));
}
const starts = (xs: number[], from: number) => xs.reduce<number[]>((s, x) => [...s, s[s.length - 1] + x], [from]).slice(0, -1);
/** Letra que cabe en `w` px. */
const fit = (t: string, w: number, max: number) => Math.min(max, (w - 14) / (t.length * 0.56));

// ---------------------------------------------------------------- rectángulo por pedazos

const TONES = ["a", "b", "b", "c"];
const toneOf = (c: number, r: number, single: boolean) => (single ? TONES[Math.min(1, c + r)] : c === 0 && r === 0 ? "a" : c === r ? "c" : "b");

function Area({ p, go }: { p: Of<"area"> } & Go) {
  const one = p.rows.length === 1, X = 46, Y = 26, W = 340 - X - 4, H = one ? 92 : p.rows.length === 3 ? 168 : 156;
  const ws = sizes(p.cols.map((c) => c.v), W, 54, p.cols.map((c) => !!c.minus)), hs = sizes(p.rows.map((r) => r.v), H, 34, p.rows.map((r) => !!r.minus));
  const xs = starts(ws, X), ys = starts(hs, Y);
  const both = p.cols.some((c) => c.minus) && p.rows.some((r) => r.minus);
  let k = 0;
  const f = (x: number) => fmt(Number(x.toPrecision(12))); // sin el ruido de 17 × 0,4
  const head = (s: Seg) => `${s.minus ? "−" : ""}${fmt(s.v)}`;
  return (
    <svg className="tc-svg" viewBox={`0 0 340 ${Y + H + 6}`} role="img" aria-label={`Rectángulo de ${p.cols.map(head).join(" y ")} por ${p.rows.map(head).join(" y ")}`}>
      {p.cols.map((c, i) => <text key={i} x={xs[i] + ws[i] / 2} y={Y - 9} textAnchor="middle" className={`tc-side${c.minus ? " minus" : ""}`} style={fade(go, 0.1 + i * 0.25)}>{head(c)}</text>)}
      {p.rows.map((r, i) => <text key={i} x={X - 8} y={ys[i] + hs[i] / 2 + 6} textAnchor="end" className={`tc-side${r.minus ? " minus" : ""}`} style={fade(go, 0.1 + i * 0.25)}>{head(r)}</text>)}
      {p.rows.map((r, j) => p.cols.map((c, i) => {
        const minus = !!c.minus !== !!r.minus, back = !!c.minus && !!r.minus, main = both && !c.minus && !r.minus;
        const t = main ? `${fmt(c.v)} × ${fmt(r.v)}` : `${minus ? "−" : back ? "+" : ""}${f(both && minus ? c.v * r.v + (c.minus ? p.rows : p.cols).reduce((s, x) => s + (x.minus ? x.v : 0), 0) * (c.minus ? c.v : r.v) : c.v * r.v)}`;
        const d = 0.25 + 0.35 * k++;
        return (
          <g key={`${i}-${j}`} className={`tc-cell ${minus ? "minus" : back ? "c" : toneOf(i, j, one || p.cols.length === 1)}`} style={fade(go, d)}>
            <rect x={xs[i] + 1.5} y={ys[j] + 1.5} width={ws[i] - 3} height={hs[j] - 3} rx="7" />
            <text x={xs[i] + ws[i] / 2} y={ys[j] + hs[j] / 2} dominantBaseline="central" textAnchor="middle" style={{ fontSize: fit(t, ws[i], Math.min(23, hs[j] * 0.62)) }}>{t}</text>
          </g>
        );
      }))}
    </svg>
  );
}

// ---------------------------------------------------------------- franjas iguales

function Strips({ p, go }: { p: Of<"strips"> } & Go) {
  // tandas iguales, una bajo otra: 25 × 8 = 200, seis veces
  if (p.lit === p.k && p.k > 1) return (
    <div className="tc-rows" role="img" aria-label={`${p.k} tandas iguales: ${p.each}. En total, ${p.total}`}>
      <span className="tc-cap" style={fade(go, 0)}>{p.whole}</span>
      {Array.from({ length: p.k }, (_, i) => (
        <div key={i} className={i ? "" : "first"} style={{ ...rise(go, 0.25 + i * 0.18), height: p.k > 5 ? 22 : 30 }}><span>{i === 0 ? p.each : p.each.split(" = ")[1]}</span></div>
      ))}
    </div>
  );
  return (
    <div className={`tc-cols${p.k > 10 ? " many" : ""}`} role="img" aria-label={`${p.whole} en ${p.k} partes iguales de ${p.each}`}>
      <span className="tc-cap" style={fade(go, 0)}>{p.whole}</span>
      <div className="tc-brace" style={fade(go, 0.1)} />
      <div className="tc-strips">
        {Array.from({ length: p.k }, (_, i) => <i key={i} className={i < p.lit ? "on" : ""} style={rise(go, 0.3 + (i * Math.min(1, 8 / p.k)) / 10)} />)}
      </div>
      <div className="tc-under" style={{ ...fade(go, 0.5 + Math.min(8, p.k) * 0.1), width: p.k > 10 ? "auto" : `${Math.max(34, (p.lit / p.k) * 100)}%` }}>
        <b>{p.lit > 1 ? p.total : p.each}</b>
        <small>{p.lit > 1 ? `${p.lit} de ${p.k}, ${p.each} cada una` : `1 de ${p.k} partes`}</small>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- cortar y poner al lado

function Cut({ p, go }: { p: Of<"cut"> } & Go) {
  const w = 134, h = 112, x = 48, y = 30;
  const move = { transform: go ? `translate(${w}px, ${-h / 2}px)` : "none", transition: "transform .9s var(--ease) .9s" };
  return (
    <svg className="tc-svg" viewBox="0 0 340 176" role="img" aria-label={`${p.w} por ${p.h} se corta por la mitad y queda ${2 * p.w} por ${p.h / 2}`}>
      <rect x={x} y={y + h / 2} width={w} height={h / 2} rx="8" className="tc-ghost" style={fade(go, 1)} />
      <g className="tc-cell a"><rect x={x} y={y} width={w} height={h / 2} rx="8" /></g>
      <g className="tc-cell b" style={move}><rect x={x} y={y + h / 2} width={w} height={h / 2} rx="8" /></g>
      <text x={x + w / 2} y={y - 9} textAnchor="middle" className="tc-side" style={{ opacity: go ? 0 : 1, transition: "opacity .3s .8s" }}>{fmt(p.w)}</text>
      <text x={x + w} y={y - 9} textAnchor="middle" className="tc-side" style={fade(go, 1.7)}>{fmt(p.w)} + {fmt(p.w)} = {fmt(2 * p.w)}</text>
      <text x={x - 8} y={y + h / 4 + 6} textAnchor="end" className="tc-side" style={fade(go, 0.5)}>{p.h / 2}</text>
      <text x={x - 8} y={y + (3 * h) / 4 + 6} textAnchor="end" className="tc-side minus" style={fade(go, 0.5)}>{p.h / 2}</text>
      <text x={x + w} y={y + h / 4} dominantBaseline="central" textAnchor="middle" className="tc-in" style={fade(go, 1.8)}>{fmt(2 * p.w)} × {p.h / 2}</text>
      <text x={x + w / 2} y={y + (3 * h) / 4} dominantBaseline="central" textAnchor="middle" className="tc-side" style={fade(go, 1.8)}>se mudó</text>
    </svg>
  );
}

// ---------------------------------------------------------------- el cuadrado y su esquina

function Bite({ p, go }: { p: Of<"bite"> } & Go) {
  const S = 132, D = 34, x = 62, y = 30, a = S - D;
  const move = { transform: go ? "none" : `translate(${a}px, ${-S}px) `, transition: "transform .9s var(--ease) 1s" };
  const { c, d } = p, sq = p.find === "square";
  return (
    <svg className="tc-svg" viewBox="0 0 340 206" role="img" aria-label={`El cuadrado de ${c} es el rectángulo de ${c - d} por ${c + d} y un cuadradito de ${d} por ${d}`}>
      <rect x={x + a} y={y} width={D} height={S} rx="6" className="tc-ghost" style={fade(go, 1)} />
      <g className="tc-cell a" style={fade(go, 0)}><rect x={x + 1} y={y + 1} width={a - 2} height={S - 2} rx="7" /></g>
      <g className="tc-cell c" style={fade(go, 0.3)}><rect x={x + a + 1} y={y + S - D + 1} width={D - 2} height={D - 2} rx="6" /></g>
      {/* la franja de la derecha se acuesta abajo */}
      <g className="tc-cell b" style={{ ...fade(go, 1.2) }}><rect x={x + 1} y={y + S + 1} width={a - 2} height={D - 2} rx="6" style={{ ...move, transformBox: "view-box" }} /></g>
      <text x={x + a / 2} y={y - 9} textAnchor="middle" className="tc-side" style={fade(go, 0.4)}>{fmt(c - d)}</text>
      <text x={x + a + D / 2} y={y - 9} textAnchor="middle" className="tc-side minus" style={fade(go, 0.4)}>{fmt(d)}</text>
      <text x={x - 8} y={y + S / 2 + 6} textAnchor="end" className="tc-side" style={fade(go, 0.4)}>{fmt(c)}</text>
      <text x={x - 8} y={y + S + D / 2 + 6} textAnchor="end" className="tc-side" style={fade(go, 1.6)}>+{fmt(d)}</text>
      <g className="tc-legend" style={fade(go, 1.9)}>
        <text x="216" y="60" className="tc-side">{sq ? "rectángulo" : "cuadrado"}</text>
        <text x="216" y="84" className="tc-num" style={{ fontSize: fit(fmt((c - d) * (c + d)), 124, 22) }}>{sq ? fmt((c - d) * (c + d)) : fmt(c * c)}</text>
        <text x="216" y="120" className="tc-side">{sq ? "más la esquina" : "menos la esquina"}</text>
        <text x="216" y="144" className="tc-num good" style={{ fontSize: 22 }}>{sq ? "+" : "−"} {fmt(d * d)}</text>
      </g>
    </svg>
  );
}

// ---------------------------------------------------------------- saltos en la recta

function Jumps({ p, go }: { p: Of<"jumps"> } & Go) {
  // con muchos saltos, los más chicos van juntos en el último
  const st = p.stops.length > 5 ? [...p.stops.slice(0, 4), p.stops[p.stops.length - 1]] : p.stops;
  const order = [...new Set(st)].sort((a, b) => a - b);
  const gaps = order.slice(1).map((v, k) => v - order[k]);
  const pos = [28, ...starts(sizes(gaps.length ? gaps : [1], 284, Math.min(52, 284 / Math.max(1, gaps.length))), 28).slice(1), 312];
  const x = (v: number) => pos[order.indexOf(v)], Y = 84;
  // si dos letreros vecinos se topan, el segundo sube un renglón
  const tags: { t: string; cx: number; y: number; h: number; size: number; w: number }[] = [];
  st.slice(1).forEach((v, k) => {
    const a = x(st[k]), b = x(v), h = Math.min(52, 20 + Math.abs(b - a) * 0.28), t = `${v < st[k] ? "−" : "+"} ${fmt(Math.abs(v - st[k]))}`, size = Math.min(17, 130 / t.length), w = t.length * size * 0.56, cx = (a + b) / 2, prev = tags[k - 1];
    let y = Y - h - 9;
    if (prev && Math.abs(prev.cx - cx) < (prev.w + w) / 2 + 6 && Math.abs(prev.y - y) < 18) y = Math.min(y, prev.y) - 18;
    tags.push({ t, cx, y, h, size, w });
  });
  const top = Math.min(0, ...tags.map((g) => g.y - 18));
  return (
    <svg className="nline tc-svg" viewBox={`0 ${top} 340 ${142 - top}`} role="img" aria-label={`En la recta: ${st.map(fmt).join(", ")}`}>
      <line x1="8" y1={Y + 6} x2="332" y2={Y + 6} className="axis" />
      {st.slice(1).map((v, k) => {
        const a = x(st[k]), b = x(v), { t, cx, y, h, size } = tags[k], d = 0.4 + k * 0.7, back = v < st[k] && st[0] < st[st.length - 1];
        return (
          <g key={k}>
            <path d={`M ${a} ${Y} Q ${(a + b) / 2} ${Y - 2 * h} ${b} ${Y}`} className={`jump ${k === 0 ? "acc" : back ? "good" : ""}`} style={{ ...draw(go, 420, d, 0.7), strokeWidth: 3 }} />
            <text x={cx} y={y} textAnchor="middle" className={`lbl ${k === 0 ? "acc" : back ? "good" : ""}`} style={{ ...fade(go, d + 0.3), fontSize: size }}>{t}</text>
          </g>
        );
      })}
      {order.map((v, k) => {
        const i = st.indexOf(v), end = i === st.length - 1, t = fmt(v);
        const cx = Math.max(t.length * 4.4 + 2, Math.min(338 - t.length * 4.4, x(v)));
        return (
          <g key={v} style={fade(go, i ? 0.3 + i * 0.7 : 0)}>
            <circle cx={x(v)} cy={Y + 6} r={end ? 7 : 5.5} className={`dot${end ? " good" : ""}`} />
            <text x={cx} y={Y + ((order.length - 1 - k) % 2 && order.length > 2 ? 52 : 31)} textAnchor="middle" className={`lbl${end ? " good strong" : ""}`} style={{ fontSize: 15.5 }}>{t}</text>
          </g>
        );
      })}
    </svg>
  );
}

// ---------------------------------------------------------------- la barra del 100%

function Bar({ p, go }: { p: Of<"bar"> } & Go) {
  const plus = p.parts.reduce((s, x) => s + x.pct, 0), total = Math.max(100, plus);
  return (
    <div className="tc-barbox" role="img" aria-label={p.parts.map((x) => `${x.label}: ${x.value}`).join("; ")}>
      <div className="tc-bar">
        {p.parts.map((x, k) => <i key={k} className={x.minus ? "minus" : TONES[Math.min(3, k * (k > 1 ? 1.5 : 1)) | 0]} style={{ width: go ? `${(x.pct / total) * 100}%` : 0, transition: `width .55s var(--ease) ${0.2 + k * 0.5}s` }} />)}
        <span className="tc-ticks" style={{ backgroundSize: `${1000 / total}% 100%` }} />
      </div>
      <div className="tc-key">
        {p.parts.map((x, k) => (
          <span key={k} style={rise(go, 0.35 + k * 0.5)}>
            <i className={x.minus ? "minus" : TONES[Math.min(3, k * (k > 1 ? 1.5 : 1)) | 0]} />
            <small>{x.label}</small>
            <b>{x.minus ? "−" : ""}{x.value}</b>
          </span>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- dobles: 2ᵖ · 2ᵠ

function Dobles({ p, go }: { p: Of<"dobles"> } & Go) {
  const total = p.minus ? p.p : p.p + p.q, left = p.minus ? p.p - p.q : total;
  const tone = (i: number) => (p.minus ? (i < left ? "a" : "gone") : i < p.p ? "a" : "b");
  const rows = Array.from({ length: Math.ceil(total / 10) }, (_, r) => Array.from({ length: Math.min(10, total - r * 10) }, (_, i) => r * 10 + i));
  return (
    <div className="tc-dobles" role="img" aria-label={p.minus ? `${p.p} dobles menos ${p.q}: quedan ${left}` : `${p.p} dobles y ${p.q} más: ${total}`}>
      <div className="tc-key">
        <span style={rise(go, 0.1)}><i className="a" /><small>{p.p} dobles</small><b>{fmt(2 ** p.p)}</b></span>
        <span style={rise(go, 0.4)}><i className={p.minus ? "minus" : "b"} /><small>{p.minus ? `quitas ${p.q}` : `${p.q} dobles`}</small><b>{p.minus ? "÷ " : ""}{fmt(2 ** p.q)}</b></span>
      </div>
      {rows.map((r, k) => (
        <div key={k} className="tc-drow">
          {r.map((i) => <i key={i} className={tone(i)} style={fade(go, 0.3 + i * 0.09)}>×2</i>)}
        </div>
      ))}
      <b className="tc-cap" style={fade(go, 0.5 + total * 0.09)}>{left} {left === 1 ? "doble" : "dobles"} = {left > 10 ? `1.024 × ${fmt(2 ** (left - 10))}` : fmt(2 ** left)}</b>
    </div>
  );
}

// ---------------------------------------------------------------- cadena

function Chain({ p, go }: { p: Of<"chain"> } & Go) {
  const long = p.items.reduce((s, x) => s + x.v.length + (x.by?.length ?? 0), 0) > 17;
  return (
    <div className={`tc-chain${long ? " tall" : ""}`}>
      {p.items.map((x, k) => (
        <span key={k} className="tc-link" style={rise(go, k * 0.5)}>
          {k > 0 && <span className="tc-by"><small>{x.by}</small><i aria-hidden="true" /></span>}
          <b className={k === p.items.length - 1 ? "end" : ""}>{x.v}</b>
        </span>
      ))}
    </div>
  );
}

export function CuentaPic({ pic }: { pic: Pic }) {
  const { go, replay, n } = useReplay(260);
  const body = (): ReactNode => {
    switch (pic.kind) {
      case "area": return <Area p={pic} go={go} />;
      case "strips": return <Strips p={pic} go={go} />;
      case "cut": return <Cut p={pic} go={go} />;
      case "bite": return <Bite p={pic} go={go} />;
      case "jumps": return <Jumps p={pic} go={go} />;
      case "bar": return <Bar p={pic} go={go} />;
      case "dobles": return <Dobles p={pic} go={go} />;
      case "chain": return <Chain p={pic} go={go} />;
    }
  };
  return <div className="tc-pic"><div key={n} className="tc-pic-in">{body()}</div><Replay onClick={replay} /></div>;
}
