import { type CSSProperties, type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { clock } from "../core/casos";
import { fmt } from "../core/facts";
import type { EarQuestion } from "../core/oido";
import { answerText, tolText, typedNumber, withinTol, zerosOff, type Display, type Op, type Part, type PromptPart, type Tol } from "../core/generators";
import { resumeClock } from "../core/sesion";
import { requeueIndex } from "../core/session";
import { haptic } from "./haptics";
import { IconCheck, IconClose } from "./icons";
import { ChoicePad, Keypad } from "./Keypad";
import { MagicBoardView, type BoardFill } from "./MagicGrid";
import { sfx } from "./sound";
import { Speaker } from "./Speaker";
import { silentHelp, speak, stopVoice, voiceSession, voiceSupported } from "./voz";

export interface DrillQuestion {
  key: string;
  a: number;
  b: number;
  answer: number;
  /** "²" muestra a² en vez de a × b; las demás, a op b */
  op?: Op;
  /** enunciado propio (porcentajes, fracciones, magnitudes) en vez de a op b */
  display?: Display;
  /** muestra la tecla de coma */
  comma?: boolean;
  isNew?: boolean;
  /** pasos de la técnica, se muestran al fallar */
  steps?: string[];
  stepsTitle?: string;
  /** ayuda visible antes de responder (práctica guiada) */
  scaffold?: ReactNode;
  /** reaparición después de un error (ya vio la respuesta) */
  retry?: boolean;
  /** la ayuda de la guiada se esconde tras "Ver pista" (guiada desvanecida) */
  scaffoldHidden?: boolean;
  /** repaso sin etiqueta: al acertar se muestra la ruta más corta con este nombre (y espera un toque) */
  route?: string;
  /** "también sirve, más larga": la ruta larga en una línea */
  longRoute?: string;
  /** al fallar, el botón "Por qué funciona" abre esto (la animación de la lección) */
  why?: { title: string; body: string; node: ReactNode };
  /** pregunta de un par confundible: no se califica */
  bonus?: boolean;
  /**
   * Pizarra que se borra (hito M): parciales antes del total.
   * 1 = se escriben y quedan a la vista · 2 = se escriben y se borran al segundo · 3 = no se escriben, solo se ve qué toca.
   */
  pizarra?: { level: 1 | 2 | 3; parts: Part[] };
  /** Guarda y calcula: antes de preguntar se muestra esto por `ms` y se esconde */
  peek?: { text: string; ms: number; label: string };
  /** texto de la tecla de saltar */
  skipLabel?: string;
  /** margen aceptado (Mundo real): se responde con Listo y se muestra el exacto */
  tol?: Tol;
  /** adonde llega el método cuando no es el exacto (Estimar): el último paso se lee "exacto …" */
  approx?: number;
  /** Elige la ruta (3b·2): antes de calcular se elige la técnica entre estas opciones */
  choose?: { options: { label: string; lesson: string }[]; correct: number; why: string };
  /**
   * De oído (4·1): la voz dice `text` y el enunciado no se ve hasta responder; el reloj parte cuando termina de hablar.
   * `showDisplay`: después de hablar se ve el enunciado (Guarda de oído: la cifra escondida y la operación).
   */
  ear?: { text: string; showDisplay?: boolean };
  /** se responde con botones (días, palabras): `answer` es la posición de la correcta */
  keys?: string[];
}

export interface DrillResult {
  key: string;
  a: number;
  b: number;
  answer: number;
  ok: boolean;
  ms: number;
  skipped: boolean;
  retry: boolean;
  mode: DrillMode;
  bonus?: boolean;
  /** lo que se tecleó, como número (para detectar "dígitos bien, ceros mal") */
  typed?: number;
  /** Elige la ruta: la lección de la ruta correcta, si la elección fue bien y cuánto tardó (ms va aparte: es la cuenta) */
  route?: { lesson: string; ok: boolean; ms: number };
}

/**
 * "show": ensayo de un show, con reloj y sin reintentos, como el jefe. "guarda": Guarda y calcula, sin reintentos pero con los pasos.
 * "caso": paso de un mini caso, sin reintentos (el caso se califica entero) y con el camino al fallar.
 * "oido": De oído (4·1), sin reintentos y con el camino al fallar. "presion": Bajo presión (su propia pantalla, solo para el registro).
 * "boleta": La boleta (su propia pantalla, solo para el registro).
 * "simulacro": las preguntas habladas del simulacro de entrevista, con reloj y sin pasos (se ven en la evaluación).
 */
export type DrillMode = "review" | "diagnostic" | "guided" | "practice" | "boss" | "show" | "guarda" | "caso" | "ruta" | "papel" | "oido" | "presion" | "conversa" | "simulacro" | "boleta";

/** Una pregunta de De oído (o hablada del simulacro) para el Drill. */
export const earDrill = (q: EarQuestion): DrillQuestion => ({
  key: q.key, a: q.a, b: q.b, answer: q.answer, op: q.op, steps: q.steps, stepsTitle: q.stepsTitle,
  ...(q.display ? { display: q.display } : {}), ...(q.comma ? { comma: true } : {}), ...(q.tol ? { tol: q.tol } : {}), ...(q.approx !== undefined ? { approx: q.approx } : {}),
  ear: { text: q.phrase },
});

/** Cómo salió cada pregunta: se dibuja como una cuenta en la fila de arriba (y en el resumen). */
export type Mark = "fast" | "ok" | "bad" | "skip";

export const markOf = (r: Pick<DrillResult, "ok" | "ms" | "skipped">, fastMs: number): Mark =>
  r.ok ? (r.ms <= fastMs ? "fast" : "ok") : r.skipped ? "skip" : "bad";

interface Props {
  questions: DrillQuestion[];
  mode: DrillMode;
  /** cada respuesta, con todas las de la ronda hasta ahí (incluida esta) */
  onAnswer?: (r: DrillResult, sofar: DrillResult[]) => void;
  onFinish: (results: DrillResult[]) => void;
  /** la X, con lo que se alcanzó a responder */
  onExit: (results: DrillResult[]) => void;
  /** milisegundos que se consideran "rápido" (sonido y color especial) */
  fastMs?: number;
  /** quién pregunta (simulacro de entrevista): su inicial reemplaza a las ondas de De oído */
  host?: string;
  /** muestra arriba el tiempo total de la ronda contra esta meta, en vez de "2/4" */
  goalMs?: number;
  /** termina la ronda antes de la última pregunta (Lo que ya sabes: varias falladas seguidas) */
  stopWhen?: (results: DrillResult[]) => boolean;
}

const MAX_REQUEUE = 2;
const COMBO_STEP = 5; // cada 5 seguidas hay una pequeña celebración

const sec = (ms: number) => (ms / 1000).toFixed(1).replace(".", ",");

/** A qué distancia quedó una respuesta con margen: "a 0,1%" o "a 0,05 puntos". "exacto" si dio justo. */
export function offText(x: number, answer: number, tol: Tol): string {
  const d = Math.abs(x - answer);
  if (d < 1e-9) return "exacto";
  if (tol.rel) {
    const pct = (d / Math.abs(answer)) * 100;
    return pct < 0.05 ? "a menos de 0,1%" : `a ${String(Math.round(pct * 10) / 10).replace(".", ",")}%`;
  }
  const r = Math.round(d * 100) / 100;
  return r === 0 ? "a menos de 0,01 puntos" : `a ${String(r).replace(".", ",")} ${r === 1 ? "punto" : "puntos"}`;
}

/** Lo que se va escribiendo, con miles con punto en la parte entera: 12345,6 → 12.345,6. */
export const typedText = (s: string) => {
  const [int, dec] = s.split(",");
  const head = int.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return dec === undefined ? head : `${head},${dec}`;
};

function Part({ p, fill }: { p: PromptPart; fill?: BoardFill }) {
  if (typeof p === "string") return <span>{p}</span>;
  if ("op" in p) return <span className="op">{p.op}</span>;
  if ("w" in p) return <span className="w">{p.w}</span>;
  if ("br" in p) return <i className="br" />;
  if ("rad" in p) return <Radical n={p.n}>{p.rad}</Radical>;
  if ("pow" in p) return <span>{p.pow[0]}<sup className="pow in">{p.pow[1]}</sup></span>;
  if ("board" in p) return <MagicBoardView board={p.board} fill={fill} />;
  return <span className="frac"><span>{p.frac[0]}</span><i /><span>{p.frac[1]}</span></span>;
}

/** Raíz con índice: el signo se estira y su barra tapa el número entero. */
export function Radical({ n, children }: { n: number; children: ReactNode }) {
  return (
    <span className="rad">
      {n !== 2 && <span className="rad-n">{n}</span>}
      <svg className="rad-sign" viewBox="0 0 40 100" preserveAspectRatio="none" aria-hidden="true">
        <path d="M1 62 L9 56 L21 97 L39 2.5" vectorEffect="non-scaling-stroke" />
      </svg>
      <span className="rad-body">{children}</span>
    </span>
  );
}

type PromptQ = Pick<DrillQuestion, "a" | "b" | "op" | "display">;

const partsOf = (q: PromptQ): PromptPart[] =>
  q.display?.parts ??
  (q.op === "²" || q.op === "^" ? [fmt(q.a)] : q.op === "√" ? [{ rad: fmt(q.a), n: q.b }] : [fmt(q.a), { op: q.op ?? "×" }, fmt(q.b)]);

/** La pregunta trae la grilla del cuadrado mágico: se responde adentro de la casilla marcada. */
const hasBoard = (q: PromptQ) => !!q.display?.parts.some((p) => typeof p !== "string" && "board" in p);

const partLen = (p: PromptPart) =>
  typeof p === "string" ? p.length : "op" in p ? 1.6 : "w" in p ? p.w.length * 0.5 + 0.6 : "br" in p || "board" in p ? 0 : "rad" in p ? p.rad.length + 1.3 : "pow" in p ? p.pow[0].length + p.pow[1].length * 0.6 : Math.max(p.frac[0].length, p.frac[1].length);

/** Ancho aproximado del enunciado, en cifras (de su línea más larga): sirve para achicar los largos (10.000 − 3.740). */
export const promptLen = (q: PromptQ) => {
  const lines = [0];
  for (const p of partsOf(q)) {
    if (typeof p !== "string" && "br" in p) lines.push(0);
    else lines[lines.length - 1] += partLen(p);
  }
  return Math.max(...lines) + (q.op === "²" || q.op === "^" ? 0.6 : 0);
};

/** El enunciado: a × b, a², a + b… o el `display` de la técnica. */
export function Prompt({ q, fill }: { q: PromptQ; fill?: BoardFill }) {
  const parts = partsOf(q);
  // cuadrado mágico: el número que hay que sumar arriba y la grilla abajo
  if (hasBoard(q)) return <><span className="mg-sumto">Todo suma <b>{String(parts[0])}</b></span><Part p={parts[parts.length - 1]} fill={fill} /></>;
  return (
    <>
      {parts.map((p, k) => <Part key={k} p={p} />)}
      {q.op === "²" && !q.display && <sup className="pow">2</sup>}
      {q.op === "^" && !q.display && <sup className="pow">{q.b}</sup>}
    </>
  );
}

/** Ondas de sonido: se mueven mientras la voz habla. */
export function EarWaves({ on, size = 132 }: { on: boolean; size?: number }) {
  return (
    <svg className={`ear-waves${on ? " on" : ""}`} width={size} height={size} viewBox="0 0 132 132" aria-hidden="true">
      <circle className="ear-core" cx="66" cy="66" r="22" />
      {[34, 46, 58].map((r, k) => <circle key={k} className="ear-ring" cx="66" cy="66" r={r} style={{ animationDelay: `${k * 240}ms` }} />)}
      <g className="ear-bars">
        {[-9, -3, 3, 9].map((x, k) => <rect key={k} x={66 + x - 2} y={56} width="4" height="20" rx="2" style={{ animationDelay: `${k * 110}ms` }} />)}
      </g>
    </svg>
  );
}

/** Fila de cuentas: una por pregunta, se colorean al responder. */
export function Beads({ marks, current }: { marks: (Mark | null)[]; current?: number }) {
  return (
    <div className="beads" aria-hidden="true">
      {marks.map((m, k) => (
        <i key={k} className={`bead${m ? ` ${m}` : ""}${k === current ? " now" : ""}`} style={{ animationDelay: `${k * 18}ms` }} />
      ))}
    </div>
  );
}

export function Drill({ questions, mode, onAnswer, onFinish, onExit, fastMs = 1500, host, goalMs, stopWhen }: Props) {
  const [queue, setQueue] = useState<DrillQuestion[]>(questions);
  const [marks, setMarks] = useState<(Mark | null)[]>(() => questions.map(() => null));
  const [i, setI] = useState(0);
  const [input, setInput] = useState("");
  const [status, setStatus] = useState<"ask" | "ok" | "bad">("ask");
  const [lastMs, setLastMs] = useState(0);
  const [combo, setCombo] = useState(0);
  const [cheer, setCheer] = useState(0); // número de la celebración (para reanimar)
  const [elapsed, setElapsed] = useState(0);
  const [hintOpen, setHintOpen] = useState(false);
  // pizarra: parcial en curso, lo escrito en cada uno y cuáles ya se borraron
  const [partIdx, setPartIdx] = useState(0);
  const [partInput, setPartInput] = useState("");
  const [partTyped, setPartTyped] = useState<string[]>([]);
  const [partHidden, setPartHidden] = useState<number[]>([]);
  const partIdxRef = useRef(0);
  const partInputRef = useRef("");
  const [peeking, setPeeking] = useState(false);
  const peekingRef = useRef(false);
  const [whyOpen, setWhyOpen] = useState(false);
  /** la pregunta fallada vuelve más adelante en esta misma ronda */
  const [comesBack, setComesBack] = useState(false);
  // De oído: la voz está hablando (teclado en pausa) y cuántas veces se pidió "Otra vez"
  const [listening, setListening] = useState(false);
  const listeningRef = useRef(false);
  const earToken = useRef(0);
  const earStarted = useRef(false);
  const [again, setAgain] = useState(0);
  // la voz no sonó (el teléfono la rechazó o nunca empezó): se muestra escrito y se avisa
  const [voiceFailed, setVoiceFailed] = useState(false);
  const voiceFailedRef = useRef(false);
  // Elige la ruta: la opción tocada (null = todavía eligiendo)
  const [picked, setPicked] = useState<number | null>(null);
  const routeRef = useRef<DrillResult["route"]>(undefined);
  const results = useRef<DrillResult[]>([]);
  const requeued = useRef<Record<string, number>>({});
  const comboRef = useRef(0);
  const t0 = useRef(performance.now());
  const inputRef = useRef("");
  const statusRef = useRef<"ask" | "ok" | "bad">("ask");
  const setSt = (st: "ask" | "ok" | "bad") => { statusRef.current = st; setStatus(st); };

  const q = queue[i];
  const target = q ? answerText(q.answer) : "";
  const quiet = mode === "diagnostic" || mode === "boss" || mode === "show" || mode === "simulacro"; // sin reintentos ni pasos
  const timed = mode === "boss" || mode === "show" || mode === "simulacro";
  const ticking = timed || goalMs !== undefined;
  // el reloj se gana: en la guiada y la libre no se muestra el tiempo
  const showTime = mode !== "guided" && mode !== "practice";
  // repaso con ruta: al acertar se queda mostrando la ruta hasta que toques
  const holdOk = !quiet && !!q?.route;

  // Guarda y calcula: el número se ve unos segundos y se esconde; el reloj parte cuando se esconde
  useEffect(() => {
    const pk = queue[i]?.peek;
    if (!pk) { peekingRef.current = false; setPeeking(false); return; }
    peekingRef.current = true;
    setPeeking(true);
    const id = setTimeout(() => { peekingRef.current = false; setPeeking(false); t0.current = performance.now(); }, pk.ms);
    return () => clearTimeout(id);
  }, [i, queue]);

  // De oído: la voz dice el problema; el reloj parte cuando termina (la primera vez)
  const say = useCallback((text: string) => {
    const token = ++earToken.current;
    listeningRef.current = true;
    setListening(true);
    void speak(text).then((r) => {
      if (token !== earToken.current) return;
      if (r === "silent" || r === "error") { voiceFailedRef.current = true; setVoiceFailed(true); }
      listeningRef.current = false;
      setListening(false);
      if (!earStarted.current) { earStarted.current = true; t0.current = performance.now(); }
    });
  }, []);

  useEffect(() => {
    const ear = queue[i]?.ear;
    earStarted.current = false;
    setAgain(0);
    if (!ear || !voiceSupported() || voiceFailedRef.current) { earToken.current++; listeningRef.current = false; setListening(false); return; }
    // un respiro antes de hablar, para que se alcance a ver el cambio de pregunta
    const id = setTimeout(() => say(ear.text), 260);
    listeningRef.current = true;
    setListening(true);
    return () => { clearTimeout(id); earToken.current++; stopVoice(); };
  }, [i, queue, say]);

  // al salir de De oído, el audio vuelve a obedecer el interruptor de silencio
  useEffect(() => () => { if (questions.some((x) => x.ear)) voiceSession(false); }, [questions]);

  useEffect(() => {
    t0.current = performance.now();
    setElapsed(0);
    if (!ticking) return;
    const id = setInterval(() => setElapsed(performance.now() - t0.current), 100);
    return () => clearInterval(id);
  }, [i, ticking]);

  // cambiar de app o bloquear el teléfono detiene el reloj: una pausa no puede calificar como respuesta lenta
  useEffect(() => {
    let hiddenAt: number | null = document.visibilityState === "hidden" ? performance.now() : null;
    const onVis = () => {
      if (document.visibilityState === "hidden") hiddenAt = performance.now();
      else if (hiddenAt !== null) { t0.current = resumeClock(t0.current, hiddenAt, performance.now()); hiddenAt = null; }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  const next = useCallback(() => {
    inputRef.current = "";
    setInput("");
    setHintOpen(false);
    setWhyOpen(false);
    partIdxRef.current = 0;
    partInputRef.current = "";
    setPartIdx(0);
    setPartInput("");
    setPartTyped([]);
    setPartHidden([]);
    setPicked(null);
    routeRef.current = undefined;
    setSt("ask");
    if (i + 1 >= queue.length || stopWhen?.(results.current)) {
      sfx.done();
      onFinish(results.current);
    } else setI(i + 1);
  }, [i, queue.length, onFinish, stopWhen]);

  const settle = useCallback((ok: boolean, skipped: boolean) => {
    if (!q) return;
    const ms = Math.round(performance.now() - t0.current);
    const typed = typedNumber(inputRef.current);
    const r: DrillResult = {
      key: q.key, a: q.a, b: q.b, answer: q.answer, ok, ms, skipped, retry: !!q.retry, mode,
      ...(q.bonus ? { bonus: true } : {}), ...(Number.isFinite(typed) ? { typed } : {}),
      ...(routeRef.current ? { route: routeRef.current } : {}),
    };
    results.current.push(r);
    onAnswer?.(r, results.current.slice());
    const mark = markOf(r, fastMs);
    setMarks((ms0) => { const c = [...ms0]; c[i] = mark; return c; });
    setLastMs(ms);

    if (ok) {
      const c = comboRef.current + 1;
      comboRef.current = c;
      setCombo(c);
      setSt("ok");
      if (mark === "fast") sfx.fast(c); else sfx.ok(c);
      const milestone = c % COMBO_STEP === 0;
      if (milestone) { setCheer((n) => n + 1); setTimeout(() => sfx.milestone(), 120); }
      // con margen, en la guiada y la libre, se alcanza a leer el exacto y a qué distancia quedaste
      const readOff = (mode === "guided" || mode === "practice") && !!q.tol && tolText(q.tol) !== "" && typed !== q.answer;
      if (!holdOk) setTimeout(next, readOff ? 1300 : milestone ? 620 : 380);
      return;
    }

    comboRef.current = 0;
    setCombo(0);
    setSt("bad");
    sfx.bad();
    haptic("bad");
    const n = requeued.current[q.key] ?? 0;
    const again = !quiet && mode !== "guarda" && mode !== "caso" && mode !== "ruta" && mode !== "papel" && mode !== "oido" && n < MAX_REQUEUE;
    setComesBack(again);
    if (again) {
      requeued.current[q.key] = n + 1;
      const at = requeueIndex(i, queue.length);
      setQueue((qs) => { const c = [...qs]; c.splice(at, 0, { ...q, isNew: false, retry: true }); return c; });
      setMarks((ms0) => { const c = [...ms0]; c.splice(at, 0, null); return c; });
    }
    if (quiet) setTimeout(next, 1100);
  }, [q, i, mode, next, onAnswer, fastMs, quiet, queue.length, holdOk]);

  const onDigit = useCallback((d: string) => {
    const st = statusRef.current;
    if (peekingRef.current || (listeningRef.current && st === "ask")) return;
    if (st !== "ask") { if ((st === "bad" && !quiet) || (st === "ok" && holdOk)) next(); return; }
    const pz = q?.pizarra;
    if (pz && pz.level <= 2 && partIdxRef.current < pz.parts.length) {
      if (d === ",") return;
      const k = partIdxRef.current;
      const want = answerText(pz.parts[k].value);
      const v = (partInputRef.current + d).slice(0, 9);
      if (v.length < want.length) { partInputRef.current = v; setPartInput(v); return; }
      setPartTyped((t) => { const c = [...t]; c[k] = v; return c; });
      if (v !== want) haptic("bad");
      if (pz.level === 2) setTimeout(() => setPartHidden((h) => [...h, k]), 1000);
      partIdxRef.current = k + 1;
      partInputRef.current = "";
      setPartIdx(k + 1);
      setPartInput("");
      return;
    }
    if (d === ",") {
      if (!q?.comma || inputRef.current.includes(",")) return;
      if (inputRef.current === "") d = "0,"; // ",5" se escribe 0,5
    }
    const v = (inputRef.current + d).slice(0, q?.tol ? 10 : 9);
    if (q?.tol && /^0\d/.test(v)) return; // sin ceros a la izquierda
    inputRef.current = v;
    setInput(v);
    // con margen no se corrige al llegar al largo: se responde con Listo
    if (!q?.tol && v.length >= target.length) settle(v === target, false);
  }, [target, settle, next, quiet, q, holdOk]);

  /** Listo: solo en preguntas con margen. */
  const onEnter = useCallback(() => {
    const st = statusRef.current;
    if (peekingRef.current || (listeningRef.current && st === "ask")) return;
    if (st !== "ask") { if ((st === "bad" && !quiet) || (st === "ok" && holdOk)) next(); return; }
    if (!q?.tol || !inputRef.current || inputRef.current.endsWith(",")) return;
    settle(withinTol(typedNumber(inputRef.current), q.answer, q.tol), false);
  }, [q, settle, next, quiet, holdOk]);

  const onDelete = useCallback(() => {
    if (statusRef.current !== "ask") return;
    const pz = q?.pizarra;
    if (pz && pz.level <= 2 && partIdxRef.current < pz.parts.length) {
      partInputRef.current = partInputRef.current.slice(0, -1);
      setPartInput(partInputRef.current);
      return;
    }
    inputRef.current = inputRef.current.slice(0, -1);
    setInput(inputRef.current);
  }, [q]);
  const onSkip = useCallback(() => { if (statusRef.current === "ask" && !peekingRef.current && !listeningRef.current) settle(false, true); }, [settle]);

  /** Botones (días, palabras): se responde con un toque. Lo elegido queda escrito en la respuesta. */
  const onPick = useCallback((k: number) => {
    const st = statusRef.current;
    if (peekingRef.current || (listeningRef.current && st === "ask")) return;
    if (st !== "ask") { if ((st === "bad" && !quiet) || (st === "ok" && holdOk)) next(); return; }
    if (!q?.keys) return;
    inputRef.current = q.keys[k];
    setInput(q.keys[k]);
    settle(k === q.answer, false);
  }, [q, settle, next, quiet, holdOk]);

  if (!q) return null;
  const choosing = !!q.choose && picked === null;
  const choose = (k: number) => {
    if (!q.choose || picked !== null || statusRef.current !== "ask") return;
    const ok = k === q.choose.correct;
    routeRef.current = { lesson: q.choose.options[q.choose.correct].lesson, ok, ms: Math.round(performance.now() - t0.current) };
    t0.current = performance.now(); // desde acá corre el tiempo de la cuenta
    setPicked(k);
    haptic(ok ? "ok" : "bad");
    if (ok) sfx.ok(1); else sfx.bad();
  };
  const typed = typedText(input); // miles con punto mientras escribes
  const shown = status === "bad" ? typed || "?" : typed;
  const showSteps = status === "bad" && q.steps && !quiet;
  const unit = q.display?.unit;
  const fast = status === "ok" && lastMs <= fastMs;
  const answerClass = status === "ok" ? (fast ? "ok fast" : "ok") : status === "bad" ? "bad" : "";
  const routeSteps = (q.steps ?? []).filter((s) => !s.startsWith("= "));
  const tapToGo = (status === "bad" && !quiet) || (status === "ok" && holdOk);
  const typedVal = typedNumber(input);
  const off = q.tol && (q.tol.rel || q.tol.abs) && status !== "ask" && Number.isFinite(typedVal) ? offText(typedVal, q.answer, q.tol) : null;
  // el error más repetido: los dígitos están bien y la coma o los ceros no
  const zeros = status === "bad" && zerosOff(typedVal, q.answer, q.tol);
  const pz = q.pizarra;
  // De oído: mientras se pregunta, el enunciado no se ve (salvo Guarda de oído, después de hablar)
  const earMode = !!q.ear && voiceSupported() && !voiceFailed;
  const hideProblem = earMode && status === "ask" && !(q.ear?.showDisplay && !listening);
  const board = hasBoard(q);
  const spent = goalMs === undefined ? 0 : results.current.reduce((t, r) => t + r.ms, 0) + (status === "ask" ? elapsed : 0);
  const writingPart = !!pz && pz.level <= 2 && partIdx < pz.parts.length && status === "ask";

  return (
    <div className="drill">
      <div className="drill-top">
        <button className="close" onClick={() => onExit(results.current)} aria-label="Salir"><IconClose /></button>
        <Beads marks={marks} current={i} />
        {goalMs === undefined
          ? <span className="drill-count">{Math.min(i + 1, queue.length)}/{queue.length}</span>
          : <span className={`drill-count drill-clock num${spent > goalMs ? " over" : ""}`}>{clock(spent)}<small> / {clock(goalMs)}</small></span>}
      </div>

      <div className={`stage${status === "bad" ? " bad" : ""}`} onClick={() => tapToGo && !whyOpen && next()}>
        <div className="stage-top">
          {q.isNew && status === "ask" ? <span className="pill accent">Nuevo</span> : q.retry && status === "ask" ? <span className="pill">Otra vez</span> : <span />}
          {combo >= 3 && (
            <span key={cheer} className={`combo${combo % COMBO_STEP === 0 && status === "ok" ? " pop" : ""}`}>
              <b className="num">{combo}</b> seguidas
            </span>
          )}
        </div>

        {peeking && q.peek ? (
          <div key={`pk${i}`} className="peek">
            <span className="eyebrow">{q.peek.label}</span>
            <div className="problem num enter" style={{ "--len": Math.max(5, q.peek.text.length) } as CSSProperties}>{q.peek.text}</div>
            <i className="peek-bar" style={{ animationDuration: `${q.peek.ms}ms` }} />
          </div>
        ) : (<>
        {earMode && status === "ask" && (
          <div key={`ear${i}`} className={`ear${listening ? " on" : ""}`}>
            {host ? <Speaker name={host} talking={listening} size={96} /> : <EarWaves on={listening} />}
            <span className="eyebrow">{listening ? (host ? `${host} pregunta` : "Escucha") : q.ear?.showDisplay ? "Guárdala y opera" : "¿Cuánto da?"}</span>
            <button
              className="ear-again"
              disabled={listening}
              onPointerDown={(e) => { e.preventDefault(); if (!listeningRef.current && q.ear) { setAgain((n) => n + 1); say(q.ear.text); } }}
            >
              Otra vez{again > 0 ? ` · ${again}` : ""}
            </button>
          </div>
        )}
        {q.ear && voiceFailed && status === "ask" && (
          <span className="pr-time wrap" role="status">No se oyó la voz: {silentHelp()}</span>
        )}
        {!hideProblem && <>
        {earMode && status !== "ask" && <span key={`eh${i}`} className="ear-heard">Lo que escuchaste</span>}
        {q.display?.lead && <span key={`l${i}`} className="lead-ctx enter">{q.display.lead}</span>}
        {q.scaffold && status === "ask" && (q.scaffoldHidden && !hintOpen
          ? <button className="hint-btn" onPointerDown={(e) => { e.preventDefault(); setHintOpen(true); }}>Ver pista</button>
          : <div className="scaffold">{q.scaffold}</div>)}
        <div key={`p${i}`} className={`problem num enter${q.display?.parts.some((p) => typeof p !== "string" && "br" in p) ? " lines" : ""}${board ? " has-board" : ""}`} aria-live="polite" style={{ "--len": Math.max(5, promptLen(q)) } as CSSProperties}>
          <Prompt q={q} fill={board ? { text: input, status } : undefined} />
        </div>
        {q.display?.ask && <div className="ask">{q.display.ask}{q.tol && tolText(q.tol) && <span className="tol-chip">{tolText(q.tol, q.display?.unit ?? "")}</span>}</div>}
        </>}
        {hideProblem && q.tol && tolText(q.tol) && <div className="ask"><span className="tol-chip">{tolText(q.tol, q.display?.unit ?? "")}</span></div>}
        {pz && (
          <div className={`pizarra lv${pz.level}`} aria-label="Pizarra">
            {pz.parts.map((pt, k) => {
              const typedK = partTyped[k];
              const ok = typedK === answerText(pt.value);
              const done = pz.level <= 2 && k < partIdx;
              const hidden = partHidden.includes(k) && status === "ask";
              return (
                <div key={k} className={`pz-row${k === partIdx && writingPart ? " now" : ""}`}>
                  <span className="pz-label num">{pt.label}</span>
                  <span className="pz-eq">=</span>
                  <span className={`pz-val num${done && !hidden ? (ok ? " ok" : " bad") : ""}`}>
                    {pz.level === 3 ? (status === "ask" ? <i className="pz-head">en tu cabeza</i> : fmt(pt.value))
                      : hidden ? <i className="pz-dots">····</i>
                      : done ? (ok ? fmt(pt.value) : <><s>{typedText(typedK)}</s> {fmt(pt.value)}</>)
                      : k === partIdx && writingPart ? <>{typedText(partInput)}<span className="caret" /></>
                      : status !== "ask" ? fmt(pt.value) : <i className="pz-blank" />}
                  </span>
                </div>
              );
            })}
          </div>
        )}
        {q.choose && (choosing ? (
          <div className="route-pick" role="group" aria-label="¿Qué ruta?">
            <span className="eyebrow">¿Qué ruta?</span>
            {q.choose.options.map((o, k) => (
              <button key={k} className="route-chip" onClick={() => choose(k)}>{o.label}</button>
            ))}
          </div>
        ) : (
          <div key={`rt${i}`} className={`route-verdict ${picked === q.choose.correct ? "ok" : "bad"}`}>
            {picked === q.choose.correct
              ? <><IconCheck /><span><b>{q.choose.options[q.choose.correct].label}</b></span></>
              : <><IconClose /><span>Era <b>{q.choose.options[q.choose.correct].label}</b> · {q.choose.why}</span></>}
          </div>
        ))}
        {!choosing && <>
        {!board && <div className={`answer num ${answerClass}${writingPart ? " waiting" : ""}${q.keys ? ` word${/^\d/.test(q.keys[0]) ? " fig" : ""}` : fmt(q.answer).length > 8 ? " long" : ""}`}>
          {status === "ok" ? (q.keys ? q.keys[q.answer] : q.tol ? typed : fmt(q.answer)) : status === "ask" && q.keys ? <span className="choice-q">?</span> : shown}
          {status === "ask" && !writingPart && !q.keys && <span className="caret" />}
          {unit && <span className={`unit${unit.length > 2 ? " word" : ""}`}>{unit}</span>}
          {fast && <span key={`g${i}`} className="glow" aria-hidden="true" />}
        </div>}
        <div className="under">
          {status === "ok" && showTime && <span key={`t${i}`} className={`time-chip${fast ? " fast" : ""}`}>{sec(lastMs)} s</span>}
          {zeros && <span key={`z${i}`} className="zeros-chip">Dígitos bien, ceros mal</span>}
          {off && !zeros && <span key={`x${i}`} className={`exact-chip${status === "bad" ? " bad" : ""}`}>exacto {unit === "US$" ? `US$ ${fmt(q.answer)}` : `${fmt(q.answer)}${unit === "%" ? "%" : unit && unit.length <= 3 ? ` ${unit}` : ""}`}{off.endsWith("%") && Number(off.slice(2, -1).replace(",", ".")) > 25 ? "" : ` · ${off}`}</span>}
          {timed && status === "ask" && !listening && <span className="timer num">{(elapsed / 1000).toFixed(1).replace(".", ",")} s</span>}
          {(q.comma || q.tol) && status === "ask" && <button className="skip-link" onPointerDown={(e) => { e.preventDefault(); onSkip(); }}>{q.skipLabel ?? "No sé"}</button>}
        </div>
        </>}
        </>)}

        {status === "ok" && holdOk && (
          <div className="reveal route">
            <span className="eyebrow">Ruta más corta · {q.route}</span>
            <div className="route-steps">
              {routeSteps.map((s, k) => <span key={k} style={{ animationDelay: `${80 + k * 110}ms` }}>{s}</span>)}
            </div>
            {q.longRoute && <p className="small muted">También sirve, más larga: {q.longRoute}</p>}
            <span className="hint">Toca para seguir</span>
          </div>
        )}

        {status === "bad" && (
          <div className="reveal">
            <span className="eyebrow">{showSteps ? q.stepsTitle ?? "El camino" : "La respuesta"}</span>
            <div className="steps">
              {showSteps
                ? q.steps!.map((s, k, all) => {
                    const exact = q.approx !== undefined && k === all.length - 1;
                    return <div key={k} className={exact ? "exact" : undefined} style={{ animationDelay: `${120 + k * 160}ms` }}>{exact ? s.replace(/^= /, "exacto ") : s}</div>;
                  })
                : <div>= {q.keys ? q.keys[q.answer] : fmt(q.answer)}{unit && ` ${unit}`}</div>}
            </div>
            {!quiet && q.why && (
              <button className="why-btn" onClick={(e) => { e.stopPropagation(); setWhyOpen(true); }}>Por qué funciona</button>
            )}
            {!quiet && <span className="hint">{mode === "caso" ? "Toca para seguir: el próximo paso parte del resultado correcto." : comesBack ? "Toca para seguir. Vuelve en un rato." : "Toca para seguir."}</span>}
          </div>
        )}
      </div>

      {whyOpen && q.why && (
        <>
          <div className="sheet-bg" onClick={() => setWhyOpen(false)} />
          <div className="sheet why-sheet" role="dialog" aria-label={q.why.title}>
            <i className="grab" />
            <span className="eyebrow">{q.stepsTitle}</span>
            <h3 className="card-title">{q.why.title}</h3>
            <div className="visual">{q.why.node}</div>
            <p className="small muted">{q.why.body}</p>
            <button className="btn block" onClick={() => setWhyOpen(false)}>Volver</button>
          </div>
        </>
      )}

      {q.keys ? (
        <ChoicePad keys={q.keys} onPick={onPick} onSkip={onSkip} disabled={peeking || choosing || (listening && status === "ask")} skipLabel={q.skipLabel} />
      ) : (
      <Keypad onDigit={onDigit} onDelete={onDelete} onSkip={q.comma || q.tol ? undefined : onSkip} comma={!!q.comma} disabled={peeking || choosing || (listening && status === "ask")} skipLabel={q.skipLabel}
        {...(q.tol ? { onEnter, ready: status !== "ask" || (input !== "" && !input.endsWith(",")) } : {})} />
      )}
    </div>
  );
}
