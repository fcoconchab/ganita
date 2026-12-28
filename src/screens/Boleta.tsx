// La boleta (hito B): sumar varios montos de cabeza. Intro con la forma y el nivel, la boleta que se imprime
// (entera o de a un monto), el total que se escribe en el mismo papel y la revelación con lo que se llevaba en cada línea.
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { LESSONS } from "../content/lessons";
import {
  BOLETA_PASS, BOLETA_ROUND, LEVELS, boletaKey, boletaLevel, boletaRound, clue, clueLine, levelScore, pace, running, shortcut,
  type Boleta as BoletaT, type Shortcut, type Via,
} from "../core/boleta";
import { fmt } from "../core/facts";
import { rng } from "../core/session";
import { resumeClock } from "../core/sesion";
import type { Progress } from "../core/storage";
import { Beads, typedText, type DrillResult, type Mark } from "../ui/Drill";
import { haptic } from "../ui/haptics";
import { IconCheck, IconChevron, IconClose } from "../ui/icons";
import { useKept } from "../ui/kept";
import { Keypad } from "../ui/Keypad";
import { sfx } from "../ui/sound";
import { keepTogether } from "../ui/text";
import { useVisibility } from "../ui/useVisibility";

interface Props {
  progress: Progress;
  /** cada boleta queda guardada al responderla */
  onAnswer: (r: DrillResult, sofar: DrillResult[]) => void;
  onRound: () => void;
  onTechnique: (id: string) => void;
  onExit: (results: DrillResult[]) => void;
}

const sec = (ms: number) => (ms / 1000).toFixed(1).replace(".", ",");
const VIAS: { id: Via; title: string; line: string }[] = [
  { id: "v", title: "A la vista", line: "La boleta entera, como al pagar" },
  { id: "u", title: "De a uno", line: "Cada monto aparece y se va" },
];
/** Las tres rutas, con la lección que enseña cada una. */
const MOVES: { id: Shortcut["lesson"]; example: string; line: string }[] = [
  { id: "comp", example: "3.990 = 4.000 − 10", line: "Sube a redondo y descuenta al final" },
  { id: "lista", example: "3.200 + 6.800 = 10.000", line: "Junta los montos que cierran en redondo" },
  { id: "izq", example: "4.500 + 7.200 = 11.000 + 700", line: "Primero los miles, después lo que sobra" },
];

interface Played { boleta: BoletaT; typed: number | null; ok: boolean; ms: number }

export function Boleta({ progress, onAnswer, onRound, onTechnique, onExit }: Props) {
  const [via, setVia] = useKept<Via>("boleta.via", "v");
  const [picked, setPicked] = useState<number | null>(null);
  const [round, setRound] = useState<{ list: BoletaT[]; n: number; via: Via; seed: number; from: number } | null>(null);
  const [played, setPlayed] = useState<Played[]>([]);
  const [done, setDone] = useState(false);
  const results = useRef<DrillResult[]>([]);
  const n = picked ?? boletaLevel(progress.log, via);

  const start = (count: number) => {
    const seed = Date.now() >>> 0;
    results.current = [];
    setPlayed([]);
    setDone(false);
    setRound({ list: boletaRound(rng(seed), count, via), n: count, via, seed, from: boletaLevel(progress.log, via) });
  };

  if (!round) {
    return <Intro progress={progress} via={via} n={n} onVia={(v) => { setVia(v); setPicked(null); }} onLevel={setPicked} onStart={() => start(n)} onTechnique={onTechnique} onExit={() => onExit([])} />;
  }
  if (done) {
    return <Result progress={progress} played={played} n={round.n} via={round.via} from={round.from} onAgain={() => start(boletaLevel(progress.log, round.via) > round.n ? boletaLevel(progress.log, round.via) : round.n)} onTechnique={onTechnique} onExit={() => onExit([])} />;
  }

  const k = played.length;
  return (
    <Play
      key={round.seed}
      list={round.list} via={round.via} played={played}
      onPlayed={(p) => {
        const r: DrillResult = {
          key: boletaKey(round.via, round.n), a: round.n, b: 0, answer: p.boleta.total, ok: p.ok, ms: p.ms, skipped: p.typed === null, retry: false, mode: "boleta",
          ...(p.typed === null ? {} : { typed: p.typed }),
        };
        results.current = [...results.current, r];
        onAnswer(r, results.current);
        setPlayed((ps) => [...ps, p]);
      }}
      onDone={() => { onRound(); sfx.done(); setDone(true); }}
      onExit={() => onExit(k ? results.current : [])}
    />
  );
}

// ---------------------------------------------------------------- intro

/** El dibujo del juego: una boleta con sus líneas y el total por escribir. */
export function BoletaMark({ size = 84 }: { size?: number }) {
  return (
    <svg className="bo-mark" width={size} height={size} viewBox="0 0 84 84" aria-hidden="true">
      <path className="sheet" d="M17 10l5 4 5-4 5 4 5-4 5 4 5-4 5 4 5-4 5 4 5-4v64l-5-4-5 4-5-4-5 4-5-4-5 4-5-4-5 4-5-4-5 4z" />
      <path className="ln" d="M25 25h16M25 34h12M25 43h18" />
      <path className="amt" d="M50 25h9M47 34h12M52 43h7" />
      <path className="rule" d="M25 52h34" />
      <path className="tot" d="M42 61h17" />
    </svg>
  );
}

function ViaArt({ via }: { via: Via }) {
  return (
    <span className={`bo-via-art ${via}`} aria-hidden="true">
      {[0, 1, 2].map((k) => <span key={k}><i /><b /></span>)}
    </span>
  );
}

function Intro({ progress, via, n, onVia, onLevel, onStart, onTechnique, onExit }: {
  progress: Progress; via: Via; n: number; onVia: (v: Via) => void; onLevel: (n: number) => void; onStart: () => void; onTechnique: (id: string) => void; onExit: () => void;
}) {
  const s = levelScore(progress.log, via, n);
  const rhythm = pace(progress.log, via);
  const next = LEVELS[LEVELS.indexOf(n as (typeof LEVELS)[number]) + 1];
  return (
    <div className="drill">
      <div className="drill-top">
        <button className="close" onClick={onExit} aria-label="Salir"><IconClose /></button>
        <span className="eyebrow" style={{ flex: 1, textAlign: "center" }}>Práctica</span>
        <span className="drill-count" />
      </div>
      <div className="lesson-body mode-intro">
        <div className="mode-hero">
          <BoletaMark />
          <div>
            <h2 className="title-xl" style={{ fontSize: 30 }}>La boleta</h2>
            <p className="muted">Suma varios montos de cabeza: la cuenta del restaurante, el súper, los gastos del mes.</p>
          </div>
        </div>

        <div className="bo-vias" role="radiogroup" aria-label="Cómo ver los montos">
          {VIAS.map((v) => (
            <button key={v.id} role="radio" aria-checked={via === v.id} className={`bo-via${via === v.id ? " on" : ""}`} onClick={() => { sfx.tap(); onVia(v.id); }}>
              <ViaArt via={v.id} />
              <b>{v.title}</b>
              <small>{v.line}</small>
            </button>
          ))}
        </div>

        <div className="card bo-level">
          <div className="row between">
            <span className="eyebrow">Montos por boleta</span>
            {rhythm !== null && <span className="small muted">Tu ritmo: <b className="num">{sec(rhythm)}</b> s por monto</span>}
          </div>
          <div className="bo-levels" role="radiogroup" aria-label="Montos por boleta">
            {LEVELS.map((x) => {
              const passed = levelScore(progress.log, via, x).passed;
              return (
                <button key={x} role="radio" aria-checked={x === n} aria-label={`${x} montos${passed ? ", nivel pasado" : ""}`} className={`num${x === n ? " on" : ""}${passed ? " passed" : ""}`} onClick={() => { sfx.tap(); onLevel(x); }}>{x}</button>
              );
            })}
          </div>
          <p className="small muted">
            {s.played ? `${s.ok} de tus últimas ${s.played} bien. ` : ""}
            {s.passed ? (next ? `Nivel pasado: sigue con ${next}.` : "Nivel pasado, y es el más alto.") : `Con ${BOLETA_PASS} de ${BOLETA_ROUND} bien ${next ? `subes a ${next}` : "pasas el último nivel"}.`}
          </p>
        </div>

        <div className="bo-moves">
          <span className="eyebrow">Tres formas de sumar menos</span>
          {MOVES.map((m) => (
            <button key={m.id} className="bo-move" onClick={() => onTechnique(m.id)}>
              <span><b className="num">{keepTogether(m.example)}</b><small>{m.line}</small></span>
              <IconChevron />
            </button>
          ))}
        </div>
        <p className="small muted">Precios de ejemplo. Es práctica: no cambia la fecha de tus repasos.</p>
      </div>
      <div className="lesson-foot">
        <button className="btn block" onClick={onStart}>Sumar {BOLETA_ROUND} boletas</button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- jugar

function Play({ list, via, played, onPlayed, onDone, onExit }: {
  list: BoletaT[]; via: Via; played: Played[]; onPlayed: (p: Played) => void; onDone: () => void; onExit: () => void;
}) {
  const [k, setK] = useState(0);
  const marks: (Mark | null)[] = list.map((_, i) => (played[i] ? (played[i].ok ? "ok" : played[i].typed === null ? "skip" : "bad") : null));
  return (
    <div className="drill bo-play">
      <div className="drill-top">
        <button className="close" onClick={onExit} aria-label="Salir"><IconClose /></button>
        <Beads marks={marks} current={k} />
        <span className="drill-count num">{k + 1}/{list.length}</span>
      </div>
      <One key={k} boleta={list[k]} via={via} last={k + 1 === list.length} onPlayed={onPlayed} onNext={() => (k + 1 < list.length ? setK(k + 1) : onDone())} />
    </div>
  );
}

const MAX_DIGITS = 8;

function One({ boleta: b, via, last, onPlayed, onNext }: { boleta: BoletaT; via: Via; last: boolean; onPlayed: (p: Played) => void; onNext: () => void }) {
  const n = b.items.length;
  // de a uno: la línea que se está mostrando (n = ya pasaron todas y toca el total)
  const [at, setAt] = useState(via === "u" ? 0 : n);
  const [input, setInput] = useState("");
  const [end, setEnd] = useState<Played | null>(null);
  const t0 = useRef(performance.now());
  const hidden = useRef<number | null>(null);
  const nextBtn = useRef<HTMLButtonElement>(null);
  // con la app escondida el reloj se detiene
  useVisibility(
    () => { if (!end) hidden.current = performance.now(); },
    () => { if (hidden.current !== null) { t0.current = resumeClock(t0.current, hidden.current, performance.now()); hidden.current = null; } },
  );
  const stepping = at < n;

  const finish = useCallback((typed: number | null) => {
    if (end) return;
    const p: Played = { boleta: b, typed, ok: typed === b.total, ms: performance.now() - t0.current };
    setEnd(p);
    onPlayed(p);
    if (p.ok) { sfx.ok(3); haptic("ok"); } else { sfx.bad(); haptic("bad"); }
  }, [b, end, onPlayed]);

  const digit = useCallback((d: string) => setInput((s) => (s.length >= MAX_DIGITS || (s === "" && d === "0") ? s : s + d)), []);
  const del = useCallback(() => setInput((s) => s.slice(0, -1)), []);
  const enter = useCallback(() => { if (input) finish(Number(input)); }, [input, finish]);
  const advance = () => { sfx.tap(); haptic("tap"); setAt((x) => x + 1); };
  // en el computador, Enter sigue; con una pausa, para que el mismo Enter que respondió no salte la revelación
  useEffect(() => {
    if (!stepping && !end) return;
    const id = setTimeout(() => nextBtn.current?.focus({ preventScroll: true }), 250);
    return () => clearTimeout(id);
  }, [stepping, end]);

  const run = useMemo(() => running(b), [b]);
  const cut = useMemo(() => shortcut(b, via), [b, via]);
  const lesson = LESSONS.find((l) => l.id === cut.lesson)!;

  return (
    <>
      <div className={`bo-stage${end ? " end" : ""}${stepping ? " step" : ""}`}>
        <Paper
          b={b} via={via} at={at} end={end} run={run} dense={n >= 8}
          total={end ? <>{!end.ok && end.typed !== null && <s>{fmt(end.typed)}</s>}{fmt(b.total)}</> : stepping ? <i className="bo-wait">?</i> : <>{typedText(input)}<span className="caret" /></>}
        />
        {end && (
          <div className="bo-after">
            <div className="bo-verdict" role="status">
              <span className={`pill ${end.ok ? "good" : end.typed === null ? "" : "bad"}`}>{end.ok ? <><IconCheck />Cuadra</> : end.typed === null ? "Así se llegaba" : "No cuadra"}</span>
              <span className="small muted">{end.ok ? <><b className="num">{sec(end.ms)}</b> s, {sec(end.ms / n)} s por monto</> : end.typed !== null ? clue(b, end.typed) : "La columna de la derecha es lo que llevabas en cada línea."}</span>
            </div>
            <div className="bo-cut">
              <span className="eyebrow">{cut.title}</span>
              {cut.steps.length ? (
                <ol>
                  {cut.steps.map((s, i) => <li key={i} style={{ animationDelay: `${0.35 + i * 0.12}s` }}><small>{s.label}</small><span className="num">{withBreaks(s.expr)}</span></li>)}
                </ol>
              ) : <p className="small muted">Suma los miles del monto y después lo que sobra. En la cabeza queda un solo número: el de la columna de la derecha.</p>}
              <span className="small muted">Lección: {lesson.title}</span>
            </div>
          </div>
        )}
      </div>

      {end ? (
        <div className="lesson-foot"><button ref={nextBtn} className="btn block" onClick={onNext}>{last ? "Ver cómo te fue" : "Siguiente boleta"}</button></div>
      ) : (
        <div className="bo-dock">
          <div className="bo-tools">
            <span className="small muted">{stepping ? (at + 1 === n ? "Último monto" : `Monto ${at + 1} de ${n}`) : b.unit ? "El total, en millones" : "Escribe el total"}</span>
            <button className="bo-lost" onClick={() => finish(null)}>Me perdí</button>
          </div>
          <div className="bo-pad">
            <Keypad onDigit={digit} onDelete={del} onEnter={enter} ready={input !== ""} disabled={stepping} />
            {stepping && (
              <button ref={nextBtn} className="bo-next" onClick={advance}>
                <b>{at + 1 === n ? "Al total" : "Siguiente monto"}</b>
                <small>{at === 0 ? "Guárdalo: al tocar, se esconde" : "Súmalo a lo que llevas"}</small>
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
}

/** La cuenta se parte solo después de un +, nunca dentro de un número ni antes del resultado. */
const withBreaks = (expr: string): ReactNode => {
  const [left, right] = expr.split(" = ");
  if (!right) return left;
  const terms = keepTogether(left).split("\u00a0+\u00a0");
  return terms.map((t, i) => (i < terms.length - 1 ? <span key={i}>{t}{"\u00a0+ "}</span> : <span key={i} className="nb">{t}{"\u00a0= "}<b>{right}</b></span>));
};

/**
 * El papel. Mientras se juega: los montos (o el de ahora, con los anteriores tapados). Al final aparece la tercera
 * columna, lo que se llevaba en cada línea.
 */
function Paper({ b, via, at, end, run, total, dense }: { b: BoletaT; via: Via; at: number; end: Played | null; run: number[]; total: ReactNode; dense: boolean }) {
  const n = b.items.length;
  const stepping = at < n;
  const masked = (x: number) => fmt(x).replace(/\d/g, "•");
  const hit = end && end.typed !== null && !end.ok ? clueLine(b, end.typed) : -1;
  // de a uno, las líneas que todavía no salen no se ven
  const rows = stepping ? b.items.slice(0, at + 1) : b.items;
  return (
    <div className={`bo-paper-box${end && !end.ok && end.typed !== null ? " off" : ""}`}>
      <div className={`bo-paper${dense ? " dense" : ""}${end ? " end" : ""}`}>
        <div className="bo-head">
          <b>{b.place}</b>
          <span>{end ? "llevas" : b.unit ? "en millones" : `${n} montos`}</span>
        </div>
        <ul>
          {rows.map((it, k) => {
            const now = stepping && k === at;
            // de a uno: lo que ya pasó queda tapado hasta el final
            const gone = via === "u" && !end && !now;
            return (
              <li key={k} className={now ? "now" : gone ? "gone" : k === hit ? "hit" : ""} style={{ animationDelay: stepping ? "0s" : `${k * 0.035}s` }}>
                <span className="bo-name">{it.name}</span>
                <span className="num bo-amt">{gone ? masked(it.amount) : fmt(it.amount)}</span>
                {end && <span className="num bo-run" style={{ animationDelay: `${0.12 + k * 0.07}s` }}>{fmt(run[k])}</span>}
              </li>
            );
          })}
        </ul>
        <div className="bo-total">
          <span>Total</span>
          <span className="num">{!b.unit && <em>$</em>}{total}</span>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- resultado

function Result({ progress, played, n, via, from, onAgain, onTechnique, onExit }: {
  progress: Progress; played: Played[]; n: number; via: Via; from: number; onAgain: () => void; onTechnique: (id: string) => void; onExit: () => void;
}) {
  const ok = played.filter((p) => p.ok).length;
  const level = boletaLevel(progress.log, via);
  const up = level > from;
  const s = levelScore(progress.log, via, n);
  const good = played.filter((p) => p.ok);
  const each = good.length ? good.reduce((t, p) => t + p.ms, 0) / good.length / n : null;
  const next = LEVELS[LEVELS.indexOf(n as (typeof LEVELS)[number]) + 1];
  useEffect(() => { if (up) sfx.milestone(); }, [up]);

  // la lección que más habría servido en esta ronda y todavía no aprendes
  const tip = useMemo(() => {
    const count = new Map<Shortcut["lesson"], number>();
    for (const p of played) { const id = shortcut(p.boleta, via).lesson; if (!progress.lessons[id]) count.set(id, (count.get(id) ?? 0) + (p.ok ? 1 : 2)); }
    const id = [...count].sort((a, b) => b[1] - a[1])[0]?.[0];
    return id ? { lesson: LESSONS.find((l) => l.id === id)!, move: MOVES.find((m) => m.id === id)! } : null;
  }, [played, progress.lessons, via]);

  return (
    <div className="drill">
      <div className="drill-top">
        <button className="close" onClick={onExit} aria-label="Salir"><IconClose /></button>
        <span className="eyebrow" style={{ flex: 1, textAlign: "center" }}>La boleta</span>
        <span className="drill-count" />
      </div>
      <div className="lesson-body bo-result">
        <div className="cb-score">
          <b className={`num${ok >= BOLETA_PASS ? " good" : ""}`}>{ok}<small> de {played.length}</small></b>
          <span className="small muted">{ok === 1 ? "cuadra" : "cuadran"}, con {n} montos {via === "u" ? "de a uno" : "a la vista"}</span>
          <h2 className="title-xl">{up ? `Subes a ${level} montos` : s.passed ? "Nivel firme" : "Sigue en este nivel"}</h2>
          <p className="muted">
            {up ? "Más líneas y precios menos redondos. La idea es la misma: un solo número en la cabeza."
              : s.passed ? (next ? `Ya lo pasaste. Prueba con ${next} montos.` : "Diez montos de cabeza: es el nivel más alto.")
              : `Con ${BOLETA_PASS} de ${BOLETA_ROUND} bien ${next ? `subes a ${next}` : "pasas el último nivel"}. La pista está en la columna de lo que llevas.`}
          </p>
          {each !== null && <span className="pill accent"><b className="num">{sec(each)}</b> s por monto</span>}
        </div>

        <div className="card bo-list">
          {played.map((p, k) => (
            <div key={k} className={p.ok ? "ok" : "bad"}>
              <i className="bo-tick">{p.ok ? <IconCheck /> : null}</i>
              <span className="bo-what"><b>{p.boleta.place}</b><small>{p.ok ? `${sec(p.ms)} s` : p.typed === null ? "Te perdiste a mitad de camino" : clue(p.boleta, p.typed)}</small></span>
              <span className="num">{p.boleta.unit ? "" : "$"}{fmt(p.boleta.total)}{p.boleta.unit && <small> {p.boleta.unit}</small>}</span>
            </div>
          ))}
        </div>

        {tip && (
          <button className="cb-link" onClick={() => onTechnique(tip.lesson.id)}>
            <span><b>{tip.lesson.title}</b><small>La lección que más te habría servido acá: {keepTogether(tip.move.example)}</small></span>
            <IconChevron />
          </button>
        )}
      </div>
      <div className="lesson-foot row" style={{ gap: 10 }}>
        <button className="btn ghost" style={{ flex: 1 }} onClick={onExit}>Terminar</button>
        <button className="btn" style={{ flex: 1 }} onClick={onAgain}>{up ? `Probar ${level}` : "Otra ronda"}</button>
      </div>
    </div>
  );
}
