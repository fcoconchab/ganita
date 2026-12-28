import type { ReactElement } from "react";
import { FACT_BY_ID, factLabel, factsOfTier, fmt, isPowerTier, type TierId } from "../core/facts";
import { isFading, isProvisional, rankOf } from "../core/mastery";
import type { Items } from "../core/session";

const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, k) => a + k);
const idOf = (a: number, b: number) => (a <= b ? `f:${a}x${b}` : `f:${b}x${a}`);

interface Props {
  tier: TierId;
  items: Items;
  now: number;
  onPick?: (factId: string) => void;
}

/** Grilla de hechos coloreada por rango. Lo que tiene el repaso atrasado se ve hueco: el borde guarda el color de su rango. */
export function FactGrid({ tier, items, now, onPick }: Props) {
  const cell = (id: string, key: string) => {
    const f = FACT_BY_ID[id];
    const st = items[id];
    const r = rankOf(st);
    return (
      <button
        key={key}
        className={`cell r-${r}${isProvisional(st) ? " prov" : ""}${isFading(st, now) ? " fade" : ""}`}
        onClick={() => onPick?.(id)}
        aria-label={`${factLabel(f)}: ${r}${isProvisional(st) ? ", falta repetirlo" : ""}${isFading(st, now) ? ", repaso atrasado" : ""}`}
      >
        {f.pow ? fmt(f.answer) : f.answer}
      </button>
    );
  };

  if (isPowerTier(tier)) {
    return (
      <div className="fgrid pgrid">
        {factsOfTier(tier).map((f) => (
          <div key={f.id} className="pcell">
            <span className="hd">{factLabel(f)}</span>
            {cell(f.id, f.id)}
          </div>
        ))}
      </div>
    );
  }

  if (tier === "A4") {
    return (
      <div className="fgrid" style={{ gridTemplateColumns: "repeat(6, minmax(0, 1fr))" }}>
        {range(20, 30).map((n) => (
          <div key={n} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <span className="hd">{n}²</span>
            {cell(idOf(n, n), String(n))}
          </div>
        ))}
      </div>
    );
  }

  const [rows, cols] =
    tier === "A1" ? [range(2, 9), range(2, 9)] :
    tier === "A2" ? [range(11, 19), range(2, 9)] :
    [range(11, 19), range(11, 19)];

  return (
    <div className="grid-wrap">
      <div className="fgrid" style={{ gridTemplateColumns: `22px repeat(${cols.length}, minmax(0, 1fr))`, minWidth: cols.length > 8 ? 330 : undefined }}>
        <span className="hd">×</span>
        {cols.map((c) => <span key={c} className="hd">{c}</span>)}
        {rows.map((r) => (
          <Row key={r} r={r} cols={cols} render={(c) => cell(idOf(r, c), `${r}-${c}`)} />
        ))}
      </div>
    </div>
  );
}

function Row({ r, cols, render }: { r: number; cols: number[]; render: (c: number) => ReactElement }) {
  return (
    <>
      <span className="hd">{r}</span>
      {cols.map((c) => render(c))}
    </>
  );
}

/** Versión diminuta para Hoy: solo color, sin números. Se ve el nivel de un vistazo. */
export function MiniMap({ tier, items, now }: { tier: TierId; items: Items; now: number }) {
  const [rows, cols] =
    tier === "A1" ? [range(2, 9), range(2, 9)] :
    tier === "A2" ? [range(11, 19), range(2, 9)] :
    tier === "A3" ? [range(11, 19), range(11, 19)] :
    [[0], range(20, 30)];
  const id = (r: number, c: number) => (tier === "A4" ? idOf(c, c) : idOf(r, c));
  return (
    <div className="minimap" style={{ gridTemplateColumns: `repeat(${cols.length}, 1fr)` }} aria-hidden="true">
      {rows.flatMap((r) => cols.map((c) => {
        const st = items[id(r, c)];
        return <i key={`${r}-${c}`} className={`r-${rankOf(st)}${isProvisional(st) ? " prov" : ""}${isFading(st, now) ? " fade" : ""}`} />;
      }))}
    </div>
  );
}
