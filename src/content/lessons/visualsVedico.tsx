// Visuales animados del Védico I (hito 1c): base cercana (Nikhilam) y diferencia de cuadrados.
// Todas las cuentas que aparecen acá están verificadas en tests/vedico.test.ts.
import { type CSSProperties, type ReactElement, useEffect, useState } from "react";
import { ACC, GOOD, Replay, fade, rise, useReplay } from "./kit";

const BIG = { fontSize: 34, display: "flex", gap: 10, alignItems: "baseline", justifyContent: "center" } as const;
const COL = { display: "flex", flexDirection: "column", alignItems: "center" } as const;

/** Trazo que se dibuja de punta a punta (largo aproximado `len`). */
const draw = (go: boolean, len: number, d: number, dur = 0.7): CSSProperties => ({
  strokeDasharray: len, strokeDashoffset: go ? 0 : len, transition: `stroke-dashoffset ${dur}s var(--ease) ${d}s`,
});

/** `on` pasa a true `ms` después de que parte la animación (para cambios que no son solo de opacidad). */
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

// ---------------------------------------------------------------- base cercana (Nikhilam)

/**
 * El esquema védico de 97 × 96: cada número con lo que le falta para 100,
 * la cuenta en cruz (97 − 4 = 93) y la de abajo (3 × 4 = 12) → 9.312.
 */
function NikHook() {
  const { go, replay, n } = useReplay(250);
  // columnas: números en x = 96 (alineados a la derecha), faltas en x = 214
  return (
    <>
      <div key={n} style={{ ...COL, gap: 6 }}>
        <svg className="nik" viewBox="0 0 300 214" role="img" aria-label="97 por 96: faltan 3 y 4 para 100; 97 menos 4 es 93; 3 por 4 es 12; 9.312">
          <text x="186" y="18" textAnchor="middle" className="lbl small" style={fade(go, 0.5)}>faltan para 100</text>
          <text x="120" y="62" textAnchor="end" className="vk">97</text>
          <text x="120" y="118" textAnchor="end" className="vk">96</text>
          <text x="210" y="62" textAnchor="end" className="vk acc" style={fade(go, 0.5)}>−3</text>
          <text x="210" y="118" textAnchor="end" className="vk acc" style={fade(go, 0.8)}>−4</text>
          {/* en cruz: 97 con el −4 */}
          <line x1="124" y1="50" x2="164" y2="98" className="xline" style={draw(go, 64, 1.4, 0.5)} />
          {/* abajo: 3 × 4 */}
          <path d="M 222 44 Q 246 76 222 108" className="xline" style={draw(go, 70, 2.7, 0.5)} />
          <text x="250" y="84" className="lbl acc" style={{ fontSize: 22, ...fade(go, 3.0) }}>×</text>
          <line x1="34" y1="138" x2="236" y2="138" className="hrule" style={fade(go, 1.0)} />
          <text x="120" y="182" textAnchor="end" className="vk strong" style={fade(go, 2.1)}>93</text>
          <text x="152" y="180" textAnchor="middle" className="vk muted" style={fade(go, 3.3)}>|</text>
          <text x="210" y="182" textAnchor="end" className="vk strong" style={fade(go, 3.3)}>12</text>
          <text x="96" y="206" textAnchor="middle" className="lbl small" style={fade(go, 2.2)}>97 − 4</text>
          <text x="186" y="206" textAnchor="middle" className="lbl small" style={fade(go, 3.4)}>3 × 4</text>
        </svg>
        <span className="num" style={{ fontSize: 50, ...GOOD, ...rise(go, 4.0) }}>9.312</span>
      </div>
      <Replay onClick={replay} />
    </>
  );
}

/**
 * Un cuadrado de 100 × 100 a escala (2,4 px por unidad). Se quita una franja de 3 y otra de 4:
 * 10.000 − 300 − 400 = 9.300. La esquina de 3 × 4 se quitó dos veces y vuelve: + 12 = 9.312.
 */
function NikArea() {
  const { go, replay, n } = useReplay(300);
  const u = 2.4, S = 100 * u, a = 3 * u, b = 4 * u; // 240 · 7,2 · 9,6
  const corner = useLater(go, n, 3200);
  return (
    <>
      <svg key={n} className="area" viewBox="-36 -30 336 360" role="img" aria-label="100 por 100 menos 300 menos 400 es 9.300; la esquina de 12 vuelve: 9.312">
        <rect x="0" y="0" width={S} height={S} className="sq" style={fade(go, 0)} />
        <text x={S / 2} y="-10" textAnchor="middle" className="lbl" style={fade(go, 0.2)}>100</text>
        <text x="-10" y={S / 2 + 6} textAnchor="end" className="lbl" style={fade(go, 0.2)}>100</text>
        {/* franja de 3 (a la derecha) y franja de 4 (abajo) */}
        <rect x={S - a} y="0" width={a} height={S} className="gone" style={fade(go, 0.9)} />
        <text x={S + 8} y={S / 2 - 30} className="lbl bad" style={fade(go, 1.0)}>3</text>
        <text x={S + 8} y={S / 2 - 8} className="lbl small" style={fade(go, 1.1)}>− 300</text>
        <rect x="0" y={S - b} width={S} height={b} className="gone" style={fade(go, 1.7)} />
        <text x="-10" y={S - 1} textAnchor="end" className="lbl bad" style={fade(go, 1.8)}>4</text>
        <text x={S / 2} y={S + 22} textAnchor="middle" className="lbl small" style={fade(go, 1.9)}>− 400</text>
        {/* lo que queda: 97 × 96 */}
        <rect x="0" y="0" width={S - a} height={S - b} className="outline" style={fade(go, 2.4)} />
        <text x={(S - a) / 2} y={(S - b) / 2 - 4} textAnchor="middle" className="lbl big" style={fade(go, 2.4)}>97 × 96</text>
        <text x={(S - a) / 2} y={(S - b) / 2 + 20} textAnchor="middle" className="lbl" style={fade(go, 2.6)}>93 centenas y algo</text>
        {/* la esquina, quitada dos veces */}
        <rect x={S - a} y={S - b} width={a} height={b} className={corner ? "corner" : "gone"} style={fade(go, 0.9)} />
        <circle cx={S - a / 2} cy={S - b / 2} r="15" className="ring" style={fade(corner, 0)} />
        <text x={S + 20} y={S + 6} className="lbl good" style={fade(corner, 0.2)}>+ 12</text>
        <text x={S / 2} y={S + 58} textAnchor="middle" className="lbl strong" style={fade(go, 2.8)}>10.000 − 300 − 400 = 9.300</text>
        <text x={S / 2} y={S + 92} textAnchor="middle" className="lbl big good" style={fade(corner, 0.6)}>9.300 + 12 = 9.312</text>
      </svg>
      <Replay onClick={replay} />
    </>
  );
}

/** Sobre 100 se suma: 104 × 107 → 111 | 28 · la derecha con dos cifras: 98 × 97 → 95 | 06. */
function NikRule() {
  const { go, replay, n } = useReplay(200);
  const step = { fontSize: 16, fontFamily: "var(--body)", fontWeight: 700, color: "var(--ink-3)", whiteSpace: "nowrap" } as const;
  return (
    <>
      <div key={n} className="num" style={{ ...COL, gap: 14, width: "100%" }}>
        <div className="mini">
          <span className="eyebrow" style={rise(go, 0)}>104 × 107 · sobran 4 y 7</span>
          <span style={{ ...step, ...rise(go, 0.3) }}>104 <span style={ACC}>+ 7</span> · 4 × 7</span>
          <div className="mini-line" style={rise(go, 0.9)}>111 <span className="muted">|</span> 28</div>
          <div className="mini-line" style={{ ...GOOD, ...rise(go, 1.5) }}>11.128</div>
        </div>
        <i className="sep" style={fade(go, 1.8)} />
        <div className="mini">
          <span className="eyebrow" style={rise(go, 1.9)}>98 × 97 · faltan 2 y 3</span>
          <span style={{ ...step, ...rise(go, 2.2) }}>98 − 3 · 2 × 3 = 6</span>
          <div className="mini-line" style={rise(go, 2.8)}>95 <span className="muted">|</span> <span style={ACC}>0</span>6</div>
          <div className="mini-line" style={{ ...GOOD, ...rise(go, 3.4) }}>9.506</div>
        </div>
      </div>
      <Replay onClick={replay} />
    </>
  );
}

// ---------------------------------------------------------------- diferencia de cuadrados

/** 47 y 53 en la recta, a 3 de 50 cada uno → 50² − 3² = 2.500 − 9 = 2.491. */
function DsqHook() {
  const { go, replay, n } = useReplay(250);
  const x = (v: number) => 20 + (v - 44) * 25; // 44 → 20 · 56 → 320
  const ticks = Array.from({ length: 13 }, (_, k) => 44 + k);
  return (
    <>
      <div key={n} style={{ ...COL, gap: 8, width: "100%" }}>
        <span className="eyebrow" style={rise(go, 0)}>47 × 53</span>
        <svg className="nline" viewBox="0 0 340 96" role="img" aria-label="47 y 53 están a 3 de 50">
          <line x1={x(44)} y1="54" x2={x(56)} y2="54" className="axis" />
          {ticks.map((v) => <line key={v} x1={x(v)} y1={v === 50 ? 44 : 49} x2={x(v)} y2={v === 50 ? 64 : 59} className="tick" />)}
          <path d={`M ${x(50)} 44 Q ${(x(50) + x(47)) / 2} 14 ${x(47)} 44`} className="jump acc" style={draw(go, 90, 0.6, 0.5)} />
          <path d={`M ${x(50)} 44 Q ${(x(50) + x(53)) / 2} 14 ${x(53)} 44`} className="jump acc" style={draw(go, 90, 0.6, 0.5)} />
          <text x={(x(50) + x(47)) / 2} y="20" textAnchor="middle" className="lbl acc" style={fade(go, 1.0)}>3</text>
          <text x={(x(50) + x(53)) / 2} y="20" textAnchor="middle" className="lbl acc" style={fade(go, 1.0)}>3</text>
          <circle cx={x(47)} cy="54" r="6" className="dot" style={fade(go, 0.2)} />
          <circle cx={x(53)} cy="54" r="6" className="dot" style={fade(go, 0.2)} />
          <text x={x(47)} y="88" textAnchor="middle" className="lbl strong">47</text>
          <text x={x(50)} y="88" textAnchor="middle" className="lbl acc">50</text>
          <text x={x(53)} y="88" textAnchor="middle" className="lbl strong">53</text>
        </svg>
        <div className="num" style={{ ...BIG, ...rise(go, 1.5) }}><span style={ACC}>50²</span><span className="muted">−</span><span style={ACC}>3²</span></div>
        <div className="num" style={{ ...BIG, ...rise(go, 2.2) }}><span>2.500</span><span className="muted">−</span><span>9</span></div>
        <span className="num" style={{ fontSize: 50, ...GOOD, ...rise(go, 2.9) }}>2.491</span>
      </div>
      <Replay onClick={replay} />
    </>
  );
}

/**
 * El rectángulo de 47 × 53 a escala (4 px por unidad): la franja de 47 × 3 que sobresale de 50
 * gira y se pega al costado. Queda un cuadrado de 50 × 50 sin una esquina de 3 × 3.
 */
function DsqArea() {
  const { go, replay, n } = useReplay(300);
  const moved = useLater(go, n, 1900);
  const u = 4, W = 47 * u, T = 3 * u, S = 50 * u; // 188 · 12 · 200
  return (
    <>
      <svg key={n} className="area" viewBox="-36 -30 300 340" role="img" aria-label="47 por 53 es 50 por 50 menos 3 por 3: 2.500 menos 9, 2.491">
        {/* bloque de 47 × 50 */}
        <rect x="0" y={T} width={W} height={S} className="sq" style={fade(go, 0)} />
        {/* franja de 47 × 3: arriba al principio; gira y baja al costado (centro de 94,6 a 194,118) */}
        <rect
          x="0" y="0" width={W} height={T} className="strip"
          style={{
            opacity: go ? 1 : 0, transformBox: "fill-box", transformOrigin: "center",
            transform: moved ? `translate(${W + T / 2 - W / 2}px, ${2 * T + W / 2 - T / 2}px) rotate(90deg)` : "none",
            transition: "opacity .4s, transform 1.1s var(--ease)",
          }}
        />
        <line x1="-6" y1={T} x2={W + 6} y2={T} className="cut" style={{ ...draw(go, 200, 0.6, 0.5), ...fade(!moved, 0) }} />
        {/* medidas antes */}
        <text x={W / 2} y="-10" textAnchor="middle" className="lbl" style={fade(go && !moved, 0.2)}>47</text>
        <text x="-10" y={T / 2 + 5} textAnchor="end" className="lbl acc" style={fade(go && !moved, 0.9)}>3</text>
        <text x="-10" y={T + S / 2 + 6} textAnchor="end" className="lbl" style={fade(go, 0.9)}>50</text>
        <text x={W / 2} y={T + S / 2 - 4} textAnchor="middle" className="lbl big" style={fade(go && !moved, 0.3)}>47 × 53</text>
        {/* después: cuadrado de 50 × 50 sin la esquina */}
        <rect x="0" y={T} width={S} height={S} className="outline" style={fade(moved, 1.0)} />
        <rect x={W} y={T} width={T} height={T} className="hole" style={fade(moved, 1.2)} />
        <text x={S / 2} y="-10" textAnchor="middle" className="lbl" style={fade(moved, 1.0)}>50</text>
        <text x={S + 8} y={T + 12} className="lbl bad" style={fade(moved, 1.4)}>− 3 × 3</text>
        <text x={W / 2} y={T + S / 2 - 4} textAnchor="middle" className="lbl big" style={fade(moved, 1.2)}>50 × 50</text>
        <text x={W / 2} y={T + S / 2 + 20} textAnchor="middle" className="lbl" style={fade(moved, 1.3)}>sin una esquina</text>
        <text x={S / 2} y={T + S + 40} textAnchor="middle" className="lbl strong" style={fade(moved, 1.8)}>47 × 53 = 50 × 50 − 3 × 3</text>
        <text x={S / 2} y={T + S + 74} textAnchor="middle" className="lbl big good" style={fade(moved, 2.3)}>2.500 − 9 = 2.491</text>
      </svg>
      <Replay onClick={replay} />
    </>
  );
}

/** Centro en 5: 63 × 67 = 65² − 2² = 4.225 − 4 = 4.221 · centro 100: 97 × 103 = 10.000 − 9 = 9.991. */
function DsqRule() {
  const { go, replay, n } = useReplay(200);
  const step = { fontSize: 15, fontFamily: "var(--body)", fontWeight: 700, color: "var(--ink-3)", whiteSpace: "nowrap" } as const;
  return (
    <>
      <div key={n} className="num" style={{ ...COL, gap: 14, width: "100%" }}>
        <div className="mini">
          <span className="eyebrow" style={rise(go, 0)}>63 × 67 · centro 65</span>
          <span style={{ ...step, ...rise(go, 0.3) }}>65²: 6 × 7 = 42, pega 25</span>
          <div className="mini-line" style={rise(go, 0.9)}><span style={ACC}>4.225</span> <span className="muted">−</span> 4</div>
          <div className="mini-line" style={{ ...GOOD, ...rise(go, 1.5) }}>4.221</div>
        </div>
        <i className="sep" style={fade(go, 1.8)} />
        <div className="mini">
          <span className="eyebrow" style={rise(go, 1.9)}>97 × 103 · centro 100</span>
          <span style={{ ...step, ...rise(go, 2.2) }}>100² − 3²</span>
          <div className="mini-line" style={rise(go, 2.8)}><span style={ACC}>10.000</span> <span className="muted">−</span> 9</div>
          <div className="mini-line" style={{ ...GOOD, ...rise(go, 3.4) }}>9.991</div>
        </div>
      </div>
      <Replay onClick={replay} />
    </>
  );
}

export const VEDICO_VISUALS: Record<string, () => ReactElement> = {
  "nik-hook": NikHook,
  "nik-area": NikArea,
  "nik-rule": NikRule,
  "dsq-hook": DsqHook,
  "dsq-area": DsqArea,
  "dsq-rule": DsqRule,
};
