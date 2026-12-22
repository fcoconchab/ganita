// Visuales animados de Verificar (hito 6·2): descartar alternativas, prueba del 9, prueba del 11 y el dígito escondido.
// Las cuentas que muestran están en VZ y se verifican en tests/verificar.test.ts.
import type { CSSProperties, ReactElement, ReactNode } from "react";
import { fmt } from "../../core/facts";
import { ACC, GOOD, fade, rise, useReplay } from "./kit";
import { BAD, Frame, NOTE } from "./visualsChile";

const LINE = (size = 24): CSSProperties => ({ fontSize: size, display: "flex", gap: 9, alignItems: "baseline", justifyContent: "center", whiteSpace: "nowrap" });

/** Las cuentas de los visuales, para el test. */
export const VZ = {
  pick: { a: 387, b: 42, est: 16000, c: 16254, size: [1624, 162544], end: 16258 },
  split: { rows: [[380, 42, 15960], [7, 40, 280], [7, 2, 14]], total: 16254 },
  close: { a: 612, b: 47, est: 30000, c: 28764, size: [17264, 44584], end: 28768 },
  nine: { a: 263, b: 546, need: 3, bad: 148598, got: 8, good: 143598, swap: 143958 },
  eleven: { a: 42, b: 38, ra: 9, rb: 5, need: 1, good: 1596, bad: 1569, badGot: 7 },
  hole: { a: 263, b: 546, c: 143598, k: 2, seen: 27, x: 3 },
  over: { a: 29, b: 96, c: 2784, k: 1, need: 3, seen: 5, x: 7 },
  full: { a: 47, b: 83, c: 3901, k: 1, need: 4, seen: 4, x: 9 },
};

// ---------------------------------------------------------------- piezas

type Tone = "" | "acc" | "good" | "bad" | "out" | "hole";

/** Una cifra como ficha. */
const Tile = ({ children, tone = "", style }: { children: ReactNode; tone?: Tone; style?: CSSProperties }) => <i className={`vf-tile ${tone}`} style={style}>{children}</i>;

/** Anillo de `m` posiciones (0 arriba): del 0 se llega a `to` pasando por `from`. Sirve para "te pasaste" y para los negativos. */
function Ring({ m, from, steps, go, d, center, label }: { m: number; from: number; steps: number; go: boolean; d: number; center: ReactNode; label: string }) {
  const R = 58, C = 80;
  const at = (k: number, r = R) => { const t = (k / m) * 2 * Math.PI - Math.PI / 2; return [C + r * Math.cos(t), C + r * Math.sin(t)]; };
  const to = (((from + steps) % m) + m) % m;
  const [x0, y0] = at(from, 40), [x1, y1] = at(to, 40);
  const full = Math.abs(steps) === m;
  const path = full
    ? `M ${x0} ${y0} A 40 40 0 1 1 ${at(from + m / 2, 40).join(" ")} A 40 40 0 1 1 ${x0} ${y0}`
    : `M ${x0} ${y0} A 40 40 0 ${Math.abs(steps) > m / 2 ? 1 : 0} ${steps > 0 ? 1 : 0} ${x1} ${y1}`;
  const len = (Math.abs(steps) / m) * 2 * Math.PI * 40;
  return (
    <svg className="nline vf-ring" viewBox="0 0 160 160" role="img" aria-label={label}>
      <path d={path} className="vf-arc" style={{ strokeDasharray: len + 1, strokeDashoffset: go ? 0 : len + 1, transition: `stroke-dashoffset 1s var(--ease) ${d + 0.4}s` }} />
      {Array.from({ length: m }, (_, k) => {
        const [x, y] = at(k, 66);
        const cls = k === to ? "to" : k === from ? "from" : "";
        return (
          <g key={k} className={`vf-node ${cls}`} style={k === to && !full ? fade(go, 0) : undefined}>
            <circle cx={x} cy={y} r="12.5" />
            <text x={x} y={y + 5} textAnchor="middle">{k}</text>
          </g>
        );
      })}
      <text x={C} y={C + 9} textAnchor="middle" className="vf-mid" style={fade(go, d + 1.2)}>{center}</text>
    </svg>
  );
}

// ---------------------------------------------------------------- descartar alternativas

function FiltroHook() {
  const { go, replay, n } = useReplay(250);
  const z = VZ.pick;
  const opts: { v: number; by?: "tamaño" | "última cifra"; d: number }[] = [
    { v: z.end, by: "última cifra", d: 2.7 }, { v: z.size[0], by: "tamaño", d: 1.3 }, { v: z.c, d: 3.5 }, { v: z.size[1], by: "tamaño", d: 1.5 },
  ];
  return (
    <Frame n={n} replay={replay} gap={12}>
      <div className="num" style={{ ...LINE(32), ...rise(go, 0) }}>{z.a} <span className="muted">×</span> {z.b}</div>
      <div className="vf-clues">
        <span style={rise(go, 0.7)}><small>tamaño</small><b className="num">≈ {fmt(z.est)}</b></span>
        <span style={rise(go, 2.1)}><small>última cifra</small><b className="num">7 × 2 = 1<em>4</em></b></span>
      </div>
      <div className="vf-opts">
        {opts.map((o) => (
          <span key={o.v} className={`num${go ? (o.by ? " cut" : " win") : ""}`} style={{ ["--d" as string]: `${o.d}s` }}>
            <b>{fmt(o.v)}</b>
            <small style={fade(go, o.d + 0.2)}>{o.by ? `fuera por ${o.by}` : "queda esta"}</small>
          </span>
        ))}
      </div>
    </Frame>
  );
}

function FiltroWhy() {
  const { go, replay, n } = useReplay(250);
  const { rows, total } = VZ.split;
  /** la última cifra en color: es la única columna que no recibe nada de las decenas */
  const last = (v: number, on: boolean) => { const s = fmt(v); return <>{s.slice(0, -1)}<em className={on ? "hot" : ""}>{s.slice(-1)}</em></>; };
  return (
    <Frame n={n} replay={replay} gap={10}>
      <span className="eyebrow" style={rise(go, 0)}>387 × 42 por partes</span>
      <div className="vf-sum num">
        {rows.map(([a, b, v], k) => (
          <span key={k} style={rise(go, 0.4 + k * 0.6)}><small>{a} × {b}</small><b>{last(v, k === 2)}</b></span>
        ))}
        <span className="tot" style={rise(go, 2.4)}><small>total</small><b>{last(total, true)}</b></span>
        <i className="vf-col" style={fade(go, 2.9)} aria-hidden="true" />
      </div>
      <span style={{ ...NOTE, ...fade(go, 3.2) }}>las decenas solo aportan ceros al final</span>
    </Frame>
  );
}

function FiltroRule() {
  const { go, replay, n } = useReplay(200);
  const z = VZ.close;
  const x = (v: number) => 20 + (v / 50000) * 300;
  const dot = (v: number, cls: string, d: number) => (
    <g key={v}>
      <circle cx={x(v)} cy="62" r="7" className={`dot ${cls}`} style={fade(go, d)} />
      <text x={x(v)} y="92" textAnchor="middle" className={`lbl ${cls}`} style={fade(go, d)}>{fmt(v)}</text>
    </g>
  );
  return (
    <Frame n={n} replay={replay} gap={10}>
      <div className="num" style={{ ...LINE(28), ...rise(go, 0) }}>{z.a} <span className="muted">×</span> {z.b}</div>
      <svg className="nline" viewBox="0 0 340 100" role="img" aria-label="Las alternativas lejos de 30.000 caen por tamaño">
        <rect x={x(z.est * 0.8)} y="46" width={x(z.est * 1.2) - x(z.est * 0.8)} height="32" rx="16" className="vf-band" style={fade(go, 0.6)} />
        <line x1={x(0)} y1="62" x2={x(50000)} y2="62" className="axis" />
        <text x={x(z.est)} y="26" textAnchor="middle" className="lbl acc" style={fade(go, 0.7)}>600 × 50 = 30.000</text>
        <line x1={x(z.est)} y1="34" x2={x(z.est)} y2="50" className="tick" style={fade(go, 0.7)} />
        {dot(z.size[0], "bad", 1.4)}{dot(z.size[1], "bad", 1.6)}
        <circle cx={x(z.c)} cy="62" r="7" className="dot good" style={fade(go, 2.1)} />
        <text x={x(z.c)} y="92" textAnchor="middle" className="lbl" style={fade(go, 2.1)}>quedan 2</text>
      </svg>
      <div className="vf-pair num">
        <span style={rise(go, 2.6)}>28.76<em style={GOOD}>4</em></span>
        <span className="muted" style={{ ...rise(go, 2.6), textDecoration: go ? "line-through" : "none" }}>28.76<em style={BAD}>8</em></span>
      </div>
      <span style={{ ...NOTE, ...fade(go, 3.2) }}>2 × 7 = 14: termina en 4</span>
    </Frame>
  );
}

// ---------------------------------------------------------------- prueba del 9

/** Fila "número → suma → lo que deja". */
const Rest = ({ go, d, n, s, r, tone }: { go: boolean; d: number; n: number; s: ReactNode; r: number; tone: CSSProperties }) => (
  <span style={rise(go, d)}><b>{fmt(n)}</b><small className="num">{s}</small><i className="vf-rest" style={tone}>{r}</i></span>
);

function NueveHook() {
  const { go, replay, n } = useReplay(250);
  const z = VZ.nine;
  return (
    <Frame n={n} replay={replay} gap={12}>
      <div className="vf-rows num">
        <Rest go={go} d={0.2} n={z.a} s="2 + 6 + 3 = 11" r={2} tone={ACC} />
        <Rest go={go} d={0.9} n={z.b} s="5 + 4 + 6 = 15" r={6} tone={ACC} />
      </div>
      <div className="vf-vs">
        <div className="good" style={rise(go, 1.8)}><small>tiene que dejar</small><b className="num">{z.need}</b><span className="num">2 × 6 = 12</span></div>
        <div className="bad" style={rise(go, 2.6)}><small>{fmt(z.bad)} deja</small><b className="num">{z.got}</b><span className="num">suma 35</span></div>
      </div>
      <span style={{ ...NOTE, ...BAD, fontSize: 15, ...fade(go, 3.3) }}>no calza: está malo</span>
    </Frame>
  );
}

function NueveWhy() {
  const { go, replay, n } = useReplay(250);
  const rows = [{ v: 200, t: "2 × 99", r: 2, w: 1 }, { v: 60, t: "6 × 9", r: 6, w: 0.27 }, { v: 3, t: "", r: 3, w: 0 }];
  return (
    <Frame n={n} replay={replay} gap={12}>
      <span className="eyebrow" style={rise(go, 0)}>263 en grupos de 9</span>
      <div className="vf-groups">
        {rows.map((r, k) => (
          <span key={k} style={rise(go, 0.3 + k * 0.6)}>
            <b className="num">{r.v}</b>
            <span className="vf-bar">
              {r.w > 0 && <i className="num" style={{ flexGrow: 0, flexBasis: `${Math.max(38, r.w * 58)}%` }}>{r.t}</i>}
              {Array.from({ length: r.r }, (_, i) => <em key={i} style={fade(go, 0.7 + k * 0.6 + i * 0.07)} />)}
            </span>
          </span>
        ))}
      </div>
      <div className="num" style={{ ...LINE(24), ...rise(go, 2.5) }}><span style={ACC}>2 + 6 + 3</span> <span className="muted">=</span> 11 <span className="muted">→</span> <span style={{ ...GOOD, fontSize: 32 }}>2</span></div>
      <span style={{ ...NOTE, ...fade(go, 3) }}>lo gris se reparte de a 9: solo importa lo que sobra</span>
    </Frame>
  );
}

function NueveRule() {
  const { go, replay, n } = useReplay(200);
  const z = VZ.nine;
  // 1 4 3 5 9 8: se va el 9, después 4 con 5, después 1 con 8
  const outAt: (number | null)[] = [2.2, 1.5, null, 1.5, 0.8, 2.2];
  const cut = (d: number | null): CSSProperties => (d === null ? {} : { opacity: go ? 0.28 : 1, transform: go ? "translateY(8px) scale(.92)" : "none", transition: `opacity .4s ${d}s, transform .5s var(--ease) ${d}s` });
  return (
    <Frame n={n} replay={replay} gap={12}>
      <div className="vf-tiles" aria-label="143.598: se van el 9, 4 con 5 y 1 con 8. Queda 3">
        {String(z.good).split("").map((c, k) => <Tile key={k} tone={outAt[k] === null ? "good" : ""} style={cut(outAt[k])}>{c}</Tile>)}
      </div>
      <div className="vf-drops num">
        <span style={rise(go, 0.9)}>9</span><span style={rise(go, 1.6)}>4 + 5</span><span style={rise(go, 2.3)}>1 + 8</span>
        <b style={{ ...GOOD, ...rise(go, 2.9) }}>deja 3</b>
      </div>
      <div className="vf-blind" style={rise(go, 3.5)}>
        <small>punto ciego: cifras cambiadas</small>
        <span className="num">143.<em>5</em><em>9</em>8 y 143.<em>9</em><em>5</em>8 <span className="muted">dejan 3 los dos</span></span>
      </div>
    </Frame>
  );
}

// ---------------------------------------------------------------- prueba del 11

/** Las cifras con su signo alternado desde la derecha. */
function Signed({ v, go, d, hot = [] }: { v: number; go: boolean; d: number; hot?: number[] }) {
  const s = String(v).split("");
  return (
    <span className="vf-tiles sm">
      {s.map((c, k) => {
        const plus = (s.length - 1 - k) % 2 === 0;
        return (
          <span key={k} className="vf-signed" style={fade(go, d + (s.length - 1 - k) * 0.18)}>
            <small className={plus ? "plus" : "minus"}>{plus ? "+" : "−"}</small>
            <Tile tone={hot.includes(k) ? "acc" : ""}>{c}</Tile>
          </span>
        );
      })}
    </span>
  );
}

function OnceHook() {
  const { go, replay, n } = useReplay(250);
  const z = VZ.eleven;
  return (
    <Frame n={n} replay={replay} gap={12}>
      <div className="num" style={{ ...LINE(24), ...rise(go, 0) }}>{z.a} <span className="muted">×</span> {z.b} <span style={{ ...NOTE, alignSelf: "center" }}>los factores dejan {z.need}</span></div>
      <div className="vf-try">
        <Signed v={z.good} go={go} d={0.5} hot={[2, 3]} />
        <span className="num" style={rise(go, 1.4)}>6 − 9 + 5 − 1 <b style={GOOD}>{z.need} ✓</b></span>
      </div>
      <div className="vf-try">
        <Signed v={z.bad} go={go} d={1.9} hot={[2, 3]} />
        <span className="num" style={rise(go, 2.8)}>9 − 6 + 5 − 1 <b style={BAD}>{z.badGot} ✗</b></span>
      </div>
    </Frame>
  );
}

function OnceWhy() {
  const { go, replay, n } = useReplay(250);
  const rows: [string, string, string, string, boolean][] = [["1", "", "", "+1", true], ["10", "11", "− 1", "−1", false], ["100", "9 × 11", "+ 1", "+1", true], ["1.000", "91 × 11", "− 1", "−1", false]];
  return (
    <Frame n={n} replay={replay} gap={12}>
      <span className="eyebrow" style={rise(go, 0)}>Lo que sobra de cada posición</span>
      <div className="vf-pos num">
        {rows.map(([p, g, r, s, plus], k) => (
          <span key={p} style={rise(go, 0.3 + k * 0.55)}>
            <b>{p}</b>
            <span className="muted">{g ? `${g} ${r}` : "sobra entero"}</span>
            <i className={plus ? "plus" : "minus"}>{s}</i>
          </span>
        ))}
      </div>
      <span style={{ ...NOTE, ...fade(go, 2.8) }}>vecinas con signo contrario: por eso ve los cambios</span>
    </Frame>
  );
}

function OnceRule() {
  const { go, replay, n } = useReplay(200);
  const z = VZ.eleven;
  return (
    <Frame n={n} replay={replay} gap={10}>
      <div className="vf-ringrow">
        <Ring m={11} from={0} steps={-2} go={go} d={0.4} center="−2" label="Desde 0, dos pasos atrás en un anillo de 11 posiciones: 9" />
        <div className="vf-side num">
          <span style={rise(go, 0.2)}><small>42</small>2 − 4 <b style={ACC}>{z.ra}</b></span>
          <span style={rise(go, 1.8)}><small>38</small>8 − 3 <b style={ACC}>{z.rb}</b></span>
          <span style={rise(go, 2.5)}><small>juntos</small>9 × 5 = 45</span>
          <span style={rise(go, 3.1)}><small>45</small>5 − 4 <b style={GOOD}>{z.need}</b></span>
        </div>
      </div>
      <span style={{ ...NOTE, ...fade(go, 1.5) }}>dos pasos antes del 0 está el 9</span>
    </Frame>
  );
}

// ---------------------------------------------------------------- el dígito escondido

function EscondidoHook() {
  const { go, replay, n } = useReplay(250);
  const z = VZ.hole;
  return (
    <Frame n={n} replay={replay} gap={14}>
      <div className="num" style={{ ...LINE(26), ...rise(go, 0) }}>{z.a} <span className="muted">×</span> {z.b}</div>
      <div className="vf-tiles" aria-label="1 4, tapada, 5 9 8">
        {String(z.c).split("").map((c, k) => k === z.k
          ? <span key={k} className={`vf-flip${go ? " on" : ""}`}><Tile tone="hole">?</Tile><Tile tone="good">{c}</Tile></span>
          : <Tile key={k} style={rise(go, 0.3 + k * 0.08)}>{c}</Tile>)}
      </div>
      <div className="es-steps num">
        <span style={rise(go, 1.1)}><small>los factores dejan</small><span style={ACC}>2 × 6 = 12 → 3</span></span>
        <span style={rise(go, 1.9)}><small>a la vista</small><span>27 → 0</span></span>
        <span style={rise(go, 2.6)}><small>falta</small><b style={GOOD}>3</b></span>
      </div>
    </Frame>
  );
}

function EscondidoWhy() {
  const { go, replay, n } = useReplay(250);
  // las mismas fichas, dictadas en otro orden: la posición nueva de cada una
  const seen = [1, 4, 5, 9, 8], to = [2, 4, 0, 3, 1];
  return (
    <Frame n={n} replay={replay} gap={14}>
      <span className="eyebrow" style={rise(go, 0)}>En cualquier orden suman 27</span>
      <div className="vf-tiles" aria-label="1, 4, 5, 9 y 8 revueltas">
        {seen.map((c, k) => (
          <Tile key={k} style={{ transform: go ? `translateX(calc(${to[k] - k} * (var(--tile) + 6px)))` : "none", transition: `transform 1s var(--ease) ${0.8 + k * 0.08}s` }}>{c}</Tile>
        ))}
      </div>
      <div className="vf-scale num">
        <span style={rise(go, 2.1)}><small>a la vista</small><b>0</b></span>
        <i style={fade(go, 2.4)}>+</i>
        <span className="hole" style={rise(go, 2.5)}><small>tapada</small><b>?</b></span>
        <i style={fade(go, 2.8)}>=</i>
        <span className="good" style={rise(go, 2.9)}><small>factores</small><b>3</b></span>
      </div>
    </Frame>
  );
}

function EscondidoRule() {
  const { go, replay, n } = useReplay(200);
  const { over, full } = VZ;
  return (
    <Frame n={n} replay={replay} gap={8}>
      <div className="vf-rings">
        <div>
          <span className="num" style={rise(go, 0)}>2.<em>?</em>84</span>
          <Ring m={9} from={over.seen} steps={over.x} go={go} d={0.3} center={over.x} label="Del 5 al 3 pasando por el 0 hay 7 pasos" />
          <small style={fade(go, 1.6)}>de 5 a 3: 7 pasos</small>
        </div>
        <div>
          <span className="num" style={rise(go, 1.8)}>3.<em>?</em>01</span>
          <Ring m={9} from={full.seen} steps={9} go={go} d={2.1} center={full.x} label="Del 4 al 4 es una vuelta entera: 9" />
          <small style={fade(go, 3.4)}>no falta: vuelta entera, 9</small>
        </div>
      </div>
    </Frame>
  );
}

export const VERIFICAR_VISUALS: Record<string, () => ReactElement> = {
  "filtro-hook": FiltroHook, "filtro-why": FiltroWhy, "filtro-rule": FiltroRule,
  "nueve-hook": NueveHook, "nueve-why": NueveWhy, "nueve-rule": NueveRule,
  "once-hook": OnceHook, "once-why": OnceWhy, "once-rule": OnceRule,
  "escondido-hook": EscondidoHook, "escondido-why": EscondidoWhy, "escondido-rule": EscondidoRule,
};
