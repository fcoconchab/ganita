import { useCallback, useEffect, useRef, useState } from "react";
import { DATE_SHOW } from "../core/shows";
import { MONTHS, WEEK, anyYearSteps, daysIn, validDate, weekday } from "../core/memoria";
import { rng } from "../core/session";
import { haptic } from "../ui/haptics";
import { IconClose } from "../ui/icons";
import { Keypad } from "../ui/Keypad";
import { sfx } from "../ui/sound";
import { Rolling, STAGGER, useWakeLock } from "./ShowStage";

interface Props {
  onExit: () => void;
}

/**
 * El día de cualquier fecha, con público:
 * 1. intro: le pasas el teléfono a alguien.
 * 2. pick: escribe una fecha (día, mes y año) o la elige el teléfono.
 * 3. date: la fecha aparece gigante. Corre el reloj.
 * 4. reveal: dices el día, tocas la pantalla y aparece el día con tu tiempo.
 */
type Phase = "intro" | "pick" | "date" | "reveal";
interface Ymd { y: number; m: number; d: number }

const sec = (ms: number) => (ms / 1000).toFixed(1).replace(".", ",");

/** "20071969" → { d: 20, m: 7, y: 1969 } (día, mes y año, como se escribe en Chile). */
const parse = (s: string): Ymd => ({ d: Number(s.slice(0, 2)), m: Number(s.slice(2, 4)), y: Number(s.slice(4, 8)) });

/** Una fecha de nacimiento creíble para quien no quiere escribir: 1940 a 2015. */
function randomDate(): Ymd {
  const r = rng(Date.now());
  const y = 1940 + Math.floor(r() * 76), m = 1 + Math.floor(r() * 12);
  return { y, m, d: 1 + Math.floor(r() * daysIn(y, m)) };
}

/** Las 8 casillas: dd / mm / aaaa, llenándose al escribir. */
function Slots({ v }: { v: string }) {
  const cell = (k: number) => <span className={`ds-c${v[k] ? " on" : ""}${k === v.length ? " now" : ""}`} key={k}>{v[k] ?? (k < 2 ? "d" : k < 4 ? "m" : "a")}</span>;
  return (
    <div className="ds-slots num" aria-label="Fecha">
      <span className="ds-g">{[0, 1].map(cell)}</span>
      <i>/</i>
      <span className="ds-g">{[2, 3].map(cell)}</span>
      <i>/</i>
      <span className="ds-g">{[4, 5, 6, 7].map(cell)}</span>
    </div>
  );
}

export function DateStage({ onExit }: Props) {
  useWakeLock();
  const [phase, setPhase] = useState<Phase>("intro");
  const [input, setInput] = useState("");
  const [date, setDate] = useState<Ymd>({ y: 1969, m: 7, d: 20 });
  const [ms, setMs] = useState(0);
  const [how, setHow] = useState(false);
  const [round, setRound] = useState(0);
  const t0 = useRef(0);
  const ready = useRef(false);

  const onDigit = useCallback((k: string) => setInput((v) => (v.length >= 8 ? v : v + k)), []);
  const onDelete = useCallback(() => setInput((v) => v.slice(0, -1)), []);

  const typed = parse(input);
  const full = input.length === 8;
  const ok = full && validDate(typed.y, typed.m, typed.d);
  const problem = full && !ok
    ? typed.y < 1900 || typed.y > 2099 ? "El año va del 1900 al 2099" : "Esa fecha no existe"
    : input.length >= 4 && (typed.m < 1 || typed.m > 12) ? "El mes va del 01 al 12"
    : input.length >= 2 && (typed.d < 1 || typed.d > 31) ? "El día va del 01 al 31" : null;

  const show = (x: Ymd) => {
    setDate(x);
    setInput("");
    setHow(false);
    ready.current = false;
    setPhase("date");
    sfx.ok(3);
    haptic("ok");
  };

  // el reloj parte cuando la fecha terminó de aparecer
  useEffect(() => {
    if (phase !== "date") return;
    const t = setTimeout(() => { t0.current = performance.now(); ready.current = true; }, 2 * STAGGER + 900);
    return () => clearTimeout(t);
  }, [phase, round]);

  const stop = () => {
    if (phase !== "date" || !ready.current) return;
    setMs(performance.now() - t0.current);
    setPhase("reveal");
    sfx.milestone();
    haptic("ok");
  };

  const again = () => { setRound((r) => r + 1); setPhase("pick"); };
  const dayName = WEEK[weekday(date.y, date.m, date.d)].toLowerCase();

  return (
    <div className={`show-stage phase-${phase}`}>
      <div className="spot" aria-hidden="true" />
      <div className="drill-top">
        <button className="close" onClick={onExit} aria-label="Salir"><IconClose /></button>
        <span className="stage-label">{DATE_SHOW.title} · en vivo</span>
        <span style={{ width: 36 }} />
      </div>

      {phase === "intro" && (
        <div className="stage-body" key="intro">
          <div className="cal-page big" aria-hidden="true"><b>?</b><span className="num">20</span><i>julio · 1969</i></div>
          <h1 className="stage-title">Pásale el teléfono a alguien</h1>
          <p className="muted stage-text">Va a escribir una fecha, la de su nacimiento por ejemplo. Tú le dices qué día de la semana fue.</p>
          <div className="stage-foot">
            <button className="btn block" onClick={() => setPhase("pick")}>Listo, se lo paso</button>
          </div>
        </div>
      )}

      {phase === "pick" && (
        <>
          <div className="stage-body tight" key={`pick${round}`}>
            <span className="pill accent">Para ti, que miras</span>
            <h1 className="stage-title">Escribe una fecha</h1>
            <p className="muted stage-text">Día, mes y año, de 1900 a 2099.</p>
            <Slots v={input} />
            <span className={`ds-msg${problem ? " bad" : ""}`} role="status">{problem ?? (ok ? `${typed.d} de ${MONTHS[typed.m - 1]} de ${typed.y}` : " ")}</span>
            <button className="btn block" disabled={!ok} onClick={() => show(typed)}>Mostrar la fecha</button>
            <button className="link stage-random" onClick={() => show(randomDate())}>Que la elija el teléfono</button>
          </div>
          <Keypad onDigit={onDigit} onDelete={onDelete} />
        </>
      )}

      {phase === "date" && (
        <button className="stage-body stage-tap" key={`date${round}`} onClick={stop} aria-label="Tocar cuando digas el día">
          <span className="stage-kicker">Su fecha</span>
          <div className="ds-day num"><Rolling text={String(date.d)} delay={120} /></div>
          <div className="ds-month">de {MONTHS[date.m - 1]} de <span className="num">{date.y}</span></div>
          <p className="muted stage-text">Dile en voz alta qué día de la semana fue.</p>
          <span className="stage-hint">Toca la pantalla cuando lo digas</span>
        </button>
      )}

      {phase === "reveal" && (
        <div className="stage-body" key={`reveal${round}`}>
          <span className="stage-kicker">Fue un</span>
          <div className="ds-reveal">
            <span className="burst" aria-hidden="true" />
            <span className="burst two" aria-hidden="true" />
            {dayName}
          </div>
          <div className="stage-eq">{date.d} de {MONTHS[date.m - 1]} de <span className="num">{date.y}</span></div>
          <span className={`time-chip big${ms <= DATE_SHOW.goalMs ? " fast" : ""}`}>en {sec(ms)} s</span>
          {how ? (
            <div className="reveal stage-how">
              <span className="eyebrow">Cómo lo hice</span>
              <div className="steps">{anyYearSteps(date.y, date.m, date.d).map((s, k) => <div key={k} style={{ animationDelay: `${80 + k * 140}ms` }}>{s}</div>)}</div>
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
