import { type CSSProperties, useCallback, useEffect, useRef, useState } from "react";
import { fmt, sup } from "../core/facts";
import { rootSteps } from "../core/generators";
import { SHOW_GOAL_MS, randomPick, validPick, type Show } from "../core/shows";
import { Radical } from "../ui/Drill";
import { haptic } from "../ui/haptics";
import { IconClose } from "../ui/icons";
import { Keypad } from "../ui/Keypad";
import { sfx } from "../ui/sound";

interface Props {
  show: Show;
  onExit: () => void;
}

/**
 * Modo público:
 * 1. intro: le pasas el teléfono a alguien.
 * 2. pick: elige un número del 10 al 99 (o lo elige la app).
 * 3. power: su número desaparece y la potencia aparece gigante, cifra por cifra. Corre el reloj.
 * 4. reveal: dices la raíz, tocas la pantalla y aparece su número con tu tiempo.
 */
type Phase = "intro" | "pick" | "power" | "reveal";

const sec = (ms: number) => (ms / 1000).toFixed(1).replace(".", ",");
export const STAGGER = 70; // ms entre cifras al aparecer

/** Mantiene la pantalla encendida durante el show (si el navegador lo permite). */
export function useWakeLock() {
  useEffect(() => {
    let lock: { release: () => Promise<void> } | null = null;
    const nav = navigator as Navigator & { wakeLock?: { request: (t: "screen") => Promise<{ release: () => Promise<void> }> } };
    nav.wakeLock?.request("screen").then((l) => { lock = l; }).catch(() => {});
    return () => { lock?.release().catch(() => {}); };
  }, []);
}

/** Un número que aparece cifra por cifra, desde abajo. */
export function Rolling({ text, delay = 0 }: { text: string; delay?: number }) {
  let k = 0;
  return (
    <span className="rolling">
      {text.split("").map((ch, i) => {
        const isDigit = ch !== ".";
        const d = delay + (isDigit ? k++ : k) * STAGGER;
        return <span key={i} className={isDigit ? "roll-d" : "roll-sep"} style={{ animationDelay: `${d}ms` }}>{ch}</span>;
      })}
    </span>
  );
}

export function ShowStage({ show, onExit }: Props) {
  useWakeLock();
  const [phase, setPhase] = useState<Phase>("intro");
  const [input, setInput] = useState("");
  const [pick, setPick] = useState(0);
  const [ms, setMs] = useState(0);
  const [how, setHow] = useState(false);
  const [round, setRound] = useState(0);
  const t0 = useRef(0);
  const ready = useRef(false);

  const value = pick ** show.power;
  const text = fmt(value);
  const digits = String(value).length;

  const onDigit = useCallback((d: string) => {
    setInput((v) => (v.length >= 2 ? v : v === "" && d === "0" ? v : v + d));
  }, []);
  const onDelete = useCallback(() => setInput((v) => v.slice(0, -1)), []);

  const raise = (n: number) => {
    setPick(n);
    setInput("");
    setHow(false);
    ready.current = false;
    setPhase("power");
    sfx.ok(3);
    haptic("ok");
  };

  // el reloj parte cuando el número terminó de aparecer
  useEffect(() => {
    if (phase !== "power") return;
    const full = digits * STAGGER + 450;
    const t = setTimeout(() => { t0.current = performance.now(); ready.current = true; }, full);
    return () => clearTimeout(t);
  }, [phase, digits, round]);

  const stop = () => {
    if (phase !== "power" || !ready.current) return;
    setMs(performance.now() - t0.current);
    setPhase("reveal");
    sfx.milestone();
    haptic("ok");
  };

  const again = () => { setRound((r) => r + 1); setPhase("pick"); };

  const n = Number(input);
  const canRaise = validPick(n);

  return (
    <div className={`show-stage phase-${phase}`}>
      <div className="spot" aria-hidden="true" />
      <div className="drill-top">
        <button className="close" onClick={onExit} aria-label="Salir"><IconClose /></button>
        <span className="stage-label">{show.title} · en vivo</span>
        <span style={{ width: 36 }} />
      </div>

      {phase === "intro" && (
        <div className="stage-body" key="intro">
          <div className="stage-art num"><Radical n={show.power}><span className="muted">?</span></Radical></div>
          <h1 className="stage-title">Pásale el teléfono a alguien</h1>
          <p className="muted stage-text">Va a elegir un número del 10 al 99 sin que lo veas. El teléfono lo eleva {show.power === 3 ? "al cubo" : "a la quinta"} y tú adivinas cuál era.</p>
          <div className="stage-foot">
            <button className="btn block" onClick={() => setPhase("pick")}>Listo, se lo paso</button>
          </div>
        </div>
      )}

      {phase === "pick" && (
        <>
          <div className="stage-body tight" key={`pick${round}`}>
            <span className="pill accent">Para ti, que miras</span>
            <h1 className="stage-title">Piensa un número del 10 al 99</h1>
            <p className="muted stage-text">Escríbelo sin que nadie lo vea.</p>
            <div className={`stage-pick num${input ? "" : " empty"}`}>{input || "··"}</div>
            <button className="btn block" disabled={!canRaise} onClick={() => raise(n)}>{show.verb}</button>
            <button className="link stage-random" onClick={() => raise(randomPick())}>Que lo elija el teléfono</button>
          </div>
          <Keypad onDigit={onDigit} onDelete={onDelete} />
        </>
      )}

      {phase === "power" && (
        <button className="stage-body stage-tap" key={`power${round}`} onClick={stop} aria-label="Tocar cuando diga la respuesta">
          <span className="stage-kicker">{show.result}</span>
          <div className="stage-power num" style={{ "--len": digits + (text.length - digits) * 0.35 } as CSSProperties}>
            <Rolling text={text} delay={120} />
          </div>
          <p className="muted stage-text">Díselo en voz alta. Que diga de qué número viene.</p>
          <span className="stage-hint">Toca la pantalla cuando responda</span>
        </button>
      )}

      {phase === "reveal" && (
        <div className="stage-body" key={`reveal${round}`}>
          <span className="stage-kicker">Tu número era</span>
          <div className="stage-reveal num">
            <span className="burst" aria-hidden="true" />
            <span className="burst two" aria-hidden="true" />
            {pick}
          </div>
          <div className="stage-eq num">{pick}{sup(show.power)} = {text}</div>
          <span className={`time-chip big${ms <= SHOW_GOAL_MS ? " fast" : ""}`}>en {sec(ms)} s</span>
          {how ? (
            <div className="reveal stage-how">
              <span className="eyebrow">Cómo lo hice</span>
              <div className="steps">{rootSteps(value, show.power).map((s, k) => <div key={k} style={{ animationDelay: `${80 + k * 160}ms` }}>{s}</div>)}</div>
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
