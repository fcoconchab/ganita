import { useCallback, useEffect, useRef, useState } from "react";
import { fmt } from "../core/facts";
import { rng } from "../core/session";
import { HIDDEN_SHOW } from "../core/shows";
import { digitsOf, escondidoSteps, randomFactors, validFactor } from "../core/verificar";
import { haptic } from "../ui/haptics";
import { IconClose } from "../ui/icons";
import { Keypad } from "../ui/Keypad";
import { sfx } from "../ui/sound";
import { useWakeLock } from "./ShowStage";

interface Props {
  onExit: () => void;
}

/**
 * El dígito escondido, con público:
 * 1. intro: le pasas el teléfono a alguien.
 * 2. pick: escribe dos números de 3 cifras (o los elige el teléfono).
 * 3. hide: el teléfono multiplica y la persona toca la cifra que quiere tapar (nunca un 0).
 * 4. back: te devuelve el teléfono con la cifra ya tapada.
 * 5. guess: ves los dos números y el resultado con el hueco. Corre el reloj.
 * 6. reveal: dices el dígito, tocas la pantalla y se da vuelta.
 */
type Phase = "intro" | "pick" | "hide" | "back" | "guess" | "reveal";

const sec = (ms: number) => (ms / 1000).toFixed(1).replace(".", ",");
/** Lo que demora en aparecer el resultado antes de partir el reloj. */
const APPEAR = 900;

/** Las cifras como fichas, en grupos de miles. `hole` = la tapada; con `onPick` se tocan; con `open`, la tapada se da vuelta. */
export function HiddenTiles({ digits, hole, onPick, open }: { digits: string; hole?: number; onPick?: (k: number) => void; open?: boolean }) {
  const cells = digits.split("").map((c, k) => {
    const gap = k > 0 && (digits.length - k) % 3 === 0 ? " gap" : "";
    if (onPick) return <button key={k} className={`hd-tile${gap}`} disabled={c === "0"} onClick={() => onPick(k)} aria-label={`Tapar el ${c}`}>{c}</button>;
    if (k !== hole) return <span key={k} className={`hd-tile${gap}`}>{c}</span>;
    return <span key={k} className={`hd-tile ${open ? "open" : "hole"}${gap}`}>{open ? c : "?"}</span>;
  });
  return <div className="hd-tiles num" style={{ ["--n" as string]: digits.length }}>{cells}</div>;
}

export function HiddenStage({ onExit }: Props) {
  useWakeLock();
  const [phase, setPhase] = useState<Phase>("intro");
  const [input, setInput] = useState("");
  const [pair, setPair] = useState<[number, number]>([263, 546]);
  const [hole, setHole] = useState(0);
  const [ms, setMs] = useState(0);
  const [how, setHow] = useState(false);
  const [round, setRound] = useState(0);
  const t0 = useRef(0);
  const ready = useRef(false);

  const onDigit = useCallback((k: string) => setInput((v) => (v.length >= 6 || (v.length % 3 === 0 && k === "0") ? v : v + k)), []);
  const onDelete = useCallback(() => setInput((v) => v.slice(0, -1)), []);

  const [a, b] = pair;
  const product = String(a * b);
  const typed: [number, number] = [Number(input.slice(0, 3)), Number(input.slice(3, 6))];
  const ok = input.length === 6 && typed.every(validFactor);

  const multiply = (p: [number, number]) => {
    setPair(p);
    setInput("");
    setHow(false);
    setPhase("hide");
    sfx.ok(3);
    haptic("ok");
  };

  const cover = (k: number) => {
    if (digitsOf(a * b)[k] === 0) return;
    setHole(k);
    setPhase("back");
    haptic("ok");
  };

  // el reloj parte cuando el resultado terminó de aparecer
  useEffect(() => {
    if (phase !== "guess") return;
    ready.current = false;
    const t = setTimeout(() => { t0.current = performance.now(); ready.current = true; }, APPEAR);
    return () => clearTimeout(t);
  }, [phase, round]);

  const stop = () => {
    if (phase !== "guess" || !ready.current) return;
    setMs(performance.now() - t0.current);
    setPhase("reveal");
    sfx.milestone();
    haptic("ok");
  };

  const again = () => { setRound((r) => r + 1); setPhase("pick"); };
  const slot = (from: number) => (
    <span className="ds-g">
      {[0, 1, 2].map((i) => { const k = from + i; return <span key={k} className={`ds-c${input[k] ? " on" : ""}${k === input.length ? " now" : ""}`}>{input[k] ?? "0"}</span>; })}
    </span>
  );

  return (
    <div className={`show-stage phase-${phase === "guess" ? "date" : phase}`}>
      <div className="spot" aria-hidden="true" />
      <div className="drill-top">
        <button className="close" onClick={onExit} aria-label="Salir"><IconClose /></button>
        <span className="stage-label">{HIDDEN_SHOW.title} · en vivo</span>
        <span style={{ width: 36 }} />
      </div>

      {phase === "intro" && (
        <div className="stage-body" key="intro">
          <div aria-hidden="true"><HiddenTiles digits="143598" hole={2} /></div>
          <h1 className="stage-title">Pásale el teléfono a alguien</h1>
          <p className="muted stage-text">Va a multiplicar dos números y a tapar una cifra del resultado. Tú le dices cuál tapó.</p>
          <div className="stage-foot">
            <button className="btn block" onClick={() => setPhase("pick")}>Listo, se lo paso</button>
          </div>
        </div>
      )}

      {phase === "pick" && (
        <>
          <div className="stage-body tight" key={`pick${round}`}>
            <span className="pill accent">Para ti, que miras</span>
            <h1 className="stage-title">Escribe dos números</h1>
            <p className="muted stage-text">De 3 cifras cada uno. El teléfono los multiplica.</p>
            <div className="ds-slots num" aria-label="Dos números de 3 cifras">{slot(0)}<i>×</i>{slot(3)}</div>
            <button className="btn block" disabled={!ok} onClick={() => multiply(typed)}>Multiplicar</button>
            <button className="link stage-random" onClick={() => multiply(randomFactors(rng(Date.now())))}>Que los elija el teléfono</button>
          </div>
          <Keypad onDigit={onDigit} onDelete={onDelete} />
        </>
      )}

      {phase === "hide" && (
        <div className="stage-body" key={`hide${round}`}>
          <span className="pill accent">Para ti, que miras</span>
          <div className="stage-eq num">{a} × {b}</div>
          <HiddenTiles digits={product} onPick={cover} />
          <h1 className="stage-title">Toca la cifra que quieras tapar</h1>
          <p className="muted stage-text">Cualquiera menos un 0. No digas cuál.</p>
        </div>
      )}

      {phase === "back" && (
        <div className="stage-body" key={`back${round}`}>
          <HiddenTiles digits={"?".repeat(product.length)} />
          <h1 className="stage-title">Tapada. Devuelve el teléfono</h1>
          <p className="muted stage-text">El reloj parte cuando se vea el resultado.</p>
          <div className="stage-foot">
            <button className="btn block" onClick={() => setPhase("guess")}>Lo tengo yo, mostrar</button>
          </div>
        </div>
      )}

      {phase === "guess" && (
        <button className="stage-body stage-tap" key={`guess${round}`} onClick={stop} aria-label="Tocar cuando digas el dígito">
          <span className="stage-kicker num hd-factors">{a} × {b}</span>
          <HiddenTiles digits={product} hole={hole} />
          <p className="muted stage-text">Dile en voz alta qué cifra tapó.</p>
          <span className="stage-hint">Toca la pantalla cuando la digas</span>
        </button>
      )}

      {phase === "reveal" && (
        <div className="stage-body" key={`reveal${round}`}>
          <span className="stage-kicker">Tapó un</span>
          <div className="ds-reveal num">
            <span className="burst" aria-hidden="true" />
            <span className="burst two" aria-hidden="true" />
            {product[hole]}
          </div>
          <HiddenTiles digits={product} hole={hole} open />
          <div className="stage-eq num">{a} × {b} = {fmt(a * b)}</div>
          <span className={`time-chip big${ms <= HIDDEN_SHOW.goalMs ? " fast" : ""}`}>en {sec(ms)} s</span>
          {how ? (
            <div className="reveal stage-how">
              <span className="eyebrow">Cómo lo hice</span>
              <div className="steps">{escondidoSteps(a, b, hole).map((s, k) => <div key={k} style={{ animationDelay: `${80 + k * 140}ms` }}>{s}</div>)}</div>
            </div>
          ) : (
            <button className="link" onClick={() => setHow(true)}>Cómo lo hice</button>
          )}
          <div className="stage-foot">
            <button className="btn block" onClick={again}>Otra vez</button>
            <button className="btn block ghost" onClick={onExit}>Terminar</button>
          </div>
        </div>
      )}
    </div>
  );
}
