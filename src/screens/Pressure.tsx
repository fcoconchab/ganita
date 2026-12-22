// Bajo presión (hito 4·1): intro, cuenta regresiva, la ronda con barra y 3 vidas, y el final con récord.
// La X o cambiar de app la pausan: el reloj se detiene y el enunciado se esconde. El puntaje se guarda con cada respuesta.
import { type CSSProperties, useCallback, useEffect, useRef, useState } from "react";
import { fmt } from "../core/facts";
import { answerText, typedNumber, withinTol } from "../core/generators";
import {
  HOLD_FOR, PRESSURE_LIVES, PRESSURE_SETS, START_FACTOR, factorText, limitMs, nextPressure, pressureBest, pressureLast, pressureStart, pressureStep,
  type Held, type PressureDeps, type PressureItem, type PressureSet, type PressureState,
} from "../core/presion";
import type { Progress } from "../core/storage";
import { Prompt, promptLen, type DrillResult } from "../ui/Drill";
import { haptic } from "../ui/haptics";
import { IconClose } from "../ui/icons";
import { Keypad } from "../ui/Keypad";
import { sfx } from "../ui/sound";
import { useVisibility } from "../ui/useVisibility";

interface Props {
  progress: Progress;
  /** dependencias por conjunto (null = no se puede jugar todavía) */
  depsOf: (set: PressureSet) => PressureDeps | null;
  onAnswer: (r: DrillResult) => void;
  /** el puntaje al día, con cada respuesta; `prev` es lo que devolvió la vez anterior en esta ronda (null la primera) */
  onRound: (set: PressureSet, s: PressureState, ms: number, prev: number | null, done: boolean) => number;
  onExit: () => void;
}

type Phase = "intro" | "count" | "run" | "pause" | "over";

const sec = (ms: number) => (ms / 1000).toFixed(1).replace(".", ",");
const typedText = (s: string) => {
  const [int, dec] = s.split(",");
  const head = int.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return dec === undefined ? head : `${head},${dec}`;
};

export function Pressure({ progress, depsOf, onAnswer, onRound, onExit }: Props) {
  const [phase, setPhase] = useState<Phase>("intro");
  const [set, setSet] = useState<PressureSet>("tablas");
  const [count, setCount] = useState(3);
  const [st, setSt] = useState<PressureState>(pressureStart);
  const stRef = useRef<PressureState>(pressureStart());
  const [item, setItem] = useState<PressureItem | null>(null);
  const [n, setN] = useState(0); // número de pregunta (para reanimar la barra)
  const [input, setInput] = useState("");
  const inputRef = useRef("");
  const [status, setStatus] = useState<"ask" | "ok" | "bad" | "time">("ask");
  const statusRef = useRef<"ask" | "ok" | "bad" | "time">("ask");
  const [misses, setMisses] = useState<PressureItem[]>([]);
  const [record, setRecord] = useState<number | null>(null);
  const recent = useRef<string[]>([]);
  const t0 = useRef(0);
  // tiempo jugado: lo acumulado antes de la última pausa y desde cuándo corre ahora
  const played = useRef(0);
  const runT0 = useRef(0);
  const savedAt = useRef<number | null>(null);
  // preguntas que se vieron y quedaron en pausa; `left`: la pausa de ahora dejó una
  const held = useRef<Held[]>([]);
  const [left, setLeft] = useState(false);
  // lo que viene después de mostrar una respuesta (se corta al pausar o salir)
  const after = useRef<ReturnType<typeof setTimeout> | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rand = useRef(Math.random);
  const deps = useRef<PressureDeps | null>(null);

  const setStatusBoth = (s: typeof status) => { statusRef.current = s; setStatus(s); };
  const limit = item ? limitMs(item.goalMs, st.factor) : 0;

  const ask = useCallback(() => {
    if (!deps.current) return;
    const { item: it, held: rest } = nextPressure(deps.current, rand.current, recent.current, held.current);
    held.current = rest;
    recent.current.push(it.key);
    inputRef.current = "";
    setInput("");
    setItem(it);
    setN((k) => k + 1);
    setStatusBoth("ask");
    t0.current = performance.now();
  }, []);

  const finishRound = useCallback(() => {
    sfx.done();
    setPhase("over");
  }, []);
  useEffect(() => () => { if (after.current) clearTimeout(after.current); }, []);

  const settle = useCallback((ok: boolean, how: "ok" | "bad" | "time") => {
    if (!item || statusRef.current !== "ask") return;
    if (timer.current) clearTimeout(timer.current);
    const ms = Math.round(performance.now() - t0.current);
    const typed = typedNumber(inputRef.current);
    onAnswer({
      key: item.key, a: item.a, b: item.b, answer: item.answer, ok, ms, skipped: how === "time", retry: false, mode: "presion",
      ...(Number.isFinite(typed) ? { typed } : {}),
    });
    const next = pressureStep(stRef.current, ok);
    stRef.current = next;
    setSt(next);
    setStatusBoth(how);
    savedAt.current = onRound(set, next, Math.round(played.current + performance.now() - runT0.current), savedAt.current, next.lives <= 0);
    if (ok) {
      if (ms <= item.goalMs) sfx.fast(next.streak); else sfx.ok(next.streak);
      after.current = setTimeout(ask, 260);
      return;
    }
    setMisses((m) => [...m, item]);
    sfx.bad();
    haptic("bad");
    after.current = setTimeout(() => (next.lives <= 0 ? finishRound() : ask()), 1150);
  }, [item, set, ask, finishRound, onAnswer, onRound]);

  const begun = st.score > 0 || st.lives < PRESSURE_LIVES;
  /** Detiene todo. La pregunta que se estaba viendo se esconde y vuelve más adelante. */
  const pause = () => {
    if (phase === "count") { setPhase(begun ? "pause" : "intro"); return; }
    if (phase !== "run" || stRef.current.lives <= 0) return;
    if (after.current) clearTimeout(after.current);
    played.current += performance.now() - runT0.current;
    const seen = statusRef.current === "ask" && !!item;
    if (seen) held.current = [...held.current, { item, wait: HOLD_FOR }];
    setLeft(seen);
    setPhase("pause");
  };
  useVisibility(pause);
  const resume = () => { setCount(3); setPhase("count"); };
  /** Cerrar la ronda desde la pausa: vale lo que se alcanzó a jugar. */
  const close = () => {
    if (!begun) { onExit(); return; }
    onRound(set, stRef.current, Math.round(played.current), savedAt.current, true);
    finishRound();
  };

  // la barra: cuando se acaba, es una vida menos
  useEffect(() => {
    if (phase !== "run" || !item || status !== "ask") return;
    // lo que queda, no la barra entera: si la app se vuelve a dibujar a mitad de pregunta, no se regala tiempo
    timer.current = setTimeout(() => settle(false, "time"), Math.max(0, t0.current + limit - performance.now()));
    return () => { if (timer.current) clearTimeout(timer.current); };
  }, [phase, item, n, status, limit, settle]);

  // cuenta regresiva 3 · 2 · 1
  useEffect(() => {
    if (phase !== "count") return;
    if (count === 0) {
      setPhase("run");
      runT0.current = performance.now();
      ask();
      return;
    }
    sfx.tap();
    const id = setTimeout(() => setCount((c) => c - 1), 600);
    return () => clearTimeout(id);
  }, [phase, count, ask]);

  const start = (s: PressureSet) => {
    const d = depsOf(s);
    if (!d) return;
    deps.current = d;
    setSet(s);
    stRef.current = pressureStart();
    setSt(stRef.current);
    setMisses([]);
    setRecord(pressureBest(progress.log, s));
    recent.current = [];
    held.current = [];
    played.current = 0;
    savedAt.current = null;
    setCount(3);
    setPhase("count");
  };

  const target = item ? answerText(item.answer) : "";
  const onDigit = useCallback((d: string) => {
    if (statusRef.current !== "ask" || !item) return;
    if (d === ",") {
      if (!item.comma || inputRef.current.includes(",")) return;
      if (inputRef.current === "") d = "0,";
    }
    const v = (inputRef.current + d).slice(0, item.tol ? 10 : 9);
    if (item.tol && /^0\d/.test(v)) return;
    inputRef.current = v;
    setInput(v);
    if (!item.tol && v.length >= target.length) settle(v === target, v === target ? "ok" : "bad");
  }, [item, target, settle]);
  const onEnter = useCallback(() => {
    if (statusRef.current !== "ask" || !item?.tol || !inputRef.current || inputRef.current.endsWith(",")) return;
    const ok = withinTol(typedNumber(inputRef.current), item.answer, item.tol);
    settle(ok, ok ? "ok" : "bad");
  }, [item, settle]);
  const onDelete = useCallback(() => {
    if (statusRef.current !== "ask") return;
    inputRef.current = inputRef.current.slice(0, -1);
    setInput(inputRef.current);
  }, []);
  const onSkip = useCallback(() => { if (statusRef.current === "ask") settle(false, "bad"); }, [settle]);

  if (phase === "intro") {
    return (
      <div className="drill">
        <div className="drill-top">
          <button className="close" onClick={onExit} aria-label="Salir"><IconClose /></button>
          <span className="eyebrow" style={{ flex: 1, textAlign: "center" }}>Modos</span>
          <span className="drill-count" />
        </div>
        <div className="lesson-body mode-intro">
          <div className="mode-hero">
            <div className="pr-demo" aria-hidden="true">
              <span className="pr-lives">{Array.from({ length: PRESSURE_LIVES }, (_, k) => <i key={k} className={k < 2 ? "on" : ""} />)}</span>
              <b className="num">7 × 8</b>
              <i className="pr-bar demo"><i /></i>
            </div>
            <div>
              <h2 className="title-xl" style={{ fontSize: 30 }}>Bajo presión</h2>
              <p className="muted">Saber la tabla con calma no basta: hay que sacarla con el reloj encima. Cada pregunta trae una barra que se vacía. Tienes 3 vidas.</p>
            </div>
          </div>

          <ol className="case-plan">
            <li><span className="num">1</span><span><b>La barra parte holgada</b><small>Dura {START_FACTOR} veces tu meta: 3 s en las tablas del 2 al 9.</small></span></li>
            <li><span className="num">2</span><span><b>Cada acierto la acorta 7%</b><small>Con 10 seguidos, 7 × 8 tiene 1,45 s. Nunca baja de 0,7× la meta.</small></span></li>
            <li><span className="num">3</span><span><b>Fallar o no llegar quita una vida</b><small>Y la barra se alarga 10% para que respires.</small></span></li>
          </ol>

          <div className="case-list">
            {PRESSURE_SETS.map((s) => {
              const ok = !!depsOf(s.id);
              const best = pressureBest(progress.log, s.id);
              const last = pressureLast(progress.log, s.id);
              return (
                <button key={s.id} className={`case-row${ok ? "" : " locked"}`} disabled={!ok} onClick={() => start(s.id)}>
                  <span className="case-icon pr-set-ico num" aria-hidden="true">{s.id === "tablas" ? "×" : "∑"}</span>
                  <span className="node-text wrap">
                    <b>{s.title}</b>
                    <span className="small muted">{ok ? s.body : "Se abre con tu primera técnica aprendida"}</span>
                    {last !== null && <span className="small muted">Última: {last}</span>}
                  </span>
                  {best !== null ? <span className="pr-best"><small>Récord</small><b className="num">{best}</b></span> : <span className="pill accent">Jugar</span>}
                </button>
              );
            })}
          </div>
          <p className="small muted">Es práctica: no cambia la fecha de tus repasos ni tus tiempos de calibración.</p>
        </div>
      </div>
    );
  }

  if (phase === "count") {
    return (
      <div className="drill">
        <div className="drill-top"><button className="close" onClick={() => (begun ? setPhase("pause") : onExit())} aria-label={begun ? "Pausar" : "Salir"}><IconClose /></button></div>
        <div className="stage">
          <span className="eyebrow">{begun ? `Sigues con ${st.lives === 1 ? "1 vida" : `${st.lives} vidas`}` : `${set === "tablas" ? "Tablas" : "Todo lo aprendido"} · 3 vidas`}</span>
          <div key={count} className="pr-count num">{count || "¡Ya!"}</div>
        </div>
      </div>
    );
  }

  if (phase === "pause") {
    const toRecord = record === null ? 0 : record - st.score + 1;
    return (
      <div className="drill">
        <div className="drill-top">
          <span className="eyebrow" style={{ flex: 1, textAlign: "center" }}>Bajo presión · {set === "tablas" ? "Tablas" : "Todo"}</span>
        </div>
        <div className="stage pr-pause">
          <span className="pill accent"><i className="pause-glyph" aria-hidden="true" />En pausa</span>
          <div className="pr-score num">{st.score}</div>
          <span className="pr-pause-of">{st.score === 1 ? "acierto" : "aciertos"}{toRecord > 0 ? `, ${toRecord} más y es récord` : st.score > 0 ? ", ya es tu récord" : ""}</span>
          <span className="pr-lives big" aria-label={`${st.lives} vidas`}>
            {Array.from({ length: PRESSURE_LIVES }, (_, k) => <i key={k} className={k < st.lives ? "on" : "lost still"} />)}
          </span>
          <p className="muted">{left ? "El reloj está detenido. Al seguir sale otra pregunta, y la que dejaste vuelve un poco después." : "El reloj está detenido. Al seguir tienes 3, 2, 1 para volver a entrar en ritmo."}</p>
        </div>
        <div className="lesson-foot mode-foot">
          <button className="btn block" onClick={resume}>Seguir</button>
          <button className="btn block ghost" onClick={close}>{begun ? "Terminar y guardar" : "Salir"}</button>
        </div>
      </div>
    );
  }

  if (phase === "over") {
    const s = st;
    const isRecord = record === null || s.score > record;
    return (
      <div className="drill">
        <div className="drill-top">
          <button className="close" onClick={onExit} aria-label="Salir"><IconClose /></button>
          <span className="eyebrow" style={{ flex: 1, textAlign: "center" }}>Bajo presión · {set === "tablas" ? "Tablas" : "Todo"}</span>
          <span className="drill-count" />
        </div>
        <div className="lesson-body mode-intro pr-over">
          <span className="eyebrow" style={{ textAlign: "center" }}>Aciertos</span>
          <div className="pr-score num">{s.score}</div>
          {isRecord && s.score > 0 ? <span className="pill accent" style={{ alignSelf: "center" }}>Nuevo récord</span>
            : record !== null && <span className="pill" style={{ alignSelf: "center" }}>Récord {record}</span>}
          <div className="stats3">
            <div className="stat"><b>{s.bestStreak}</b><span>mejor racha</span></div>
            <div className="stat"><b>{factorText(s.factor)}</b><span>barra final, de tu meta</span></div>
            <div className="stat"><b>{misses.length}</b><span>{misses.length === 1 ? "vida perdida" : "vidas perdidas"}</span></div>
          </div>
          {misses.length > 0 && (
            <div className="card">
              <span className="eyebrow">Donde se fueron las vidas</span>
              {misses.map((m, k) => (
                <div key={k} className="pr-miss num"><span className="pr-miss-q"><Prompt q={m} /></span><b>= {fmt(m.answer)}</b></div>
              ))}
              <span className="small muted">Las que fallaste bajo presión son las que más rinde repasar con calma.</span>
            </div>
          )}
        </div>
        <div className="lesson-foot" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <button className="btn block" onClick={() => start(set)}>Otra ronda</button>
          <button className="btn block ghost" onClick={onExit}>Listo</button>
        </div>
      </div>
    );
  }

  if (!item) return null;
  const shown = typedText(input);
  return (
    <div className="drill pressure">
      <div className="drill-top">
        <button className="close" onClick={() => (begun ? pause() : onExit())} aria-label={begun ? "Pausar" : "Salir"}><IconClose /></button>
        <span className="pr-lives big" aria-label={`${st.lives} vidas`}>
          {Array.from({ length: PRESSURE_LIVES }, (_, k) => <i key={k} className={k < st.lives ? "on" : "lost"} />)}
        </span>
        <span className="pr-now num" aria-label={`${st.score} aciertos`}>{st.score}</span>
      </div>
      <div className={`stage${status === "bad" || status === "time" ? " bad" : ""}`}>
        <div className="stage-top">
          <span className="pr-limit small muted">barra de {sec(limit)} s</span>
          {st.streak >= 3 && <span className="combo"><b className="num">{st.streak}</b> seguidas</span>}
        </div>
        {item.display?.lead && <span key={`l${n}`} className="lead-ctx enter">{item.display.lead}</span>}
        <div key={`p${n}`} className={`problem num enter${item.display?.parts.some((p) => typeof p !== "string" && "br" in p) ? " lines" : ""}`} style={{ "--len": Math.max(5, promptLen(item)) } as CSSProperties}>
          <Prompt q={item} />
        </div>
        {item.display?.ask && <div className="ask">{item.display.ask}</div>}
        <i key={`b${n}`} className={`pr-bar${status === "ask" ? " run" : " stop"}`} style={{ "--ms": `${limit}ms` } as CSSProperties}><i /></i>
        <div className={`answer num ${status === "ok" ? "ok" : status === "ask" ? "" : "bad"}`}>
          {status === "ok" ? (item.tol ? shown : fmt(item.answer)) : status === "ask" ? shown : shown || "?"}
          {status === "ask" && <span className="caret" />}
          {item.display?.unit && <span className={`unit${item.display.unit.length > 2 ? " word" : ""}`}>{item.display.unit}</span>}
        </div>
        <div className="under">
          {status === "time" && <span className="pr-time">Se acabó el tiempo</span>}
          {(status === "bad" || status === "time") && <span className="exact-chip bad">= {fmt(item.answer)}</span>}
          {(item.comma || item.tol) && status === "ask" && <button className="skip-link" onPointerDown={(e) => { e.preventDefault(); onSkip(); }}>Paso</button>}
        </div>
      </div>
      <Keypad onDigit={onDigit} onDelete={onDelete} onSkip={item.comma || item.tol ? undefined : onSkip} comma={!!item.comma} disabled={status !== "ask"} skipLabel="Paso"
        {...(item.tol ? { onEnter, ready: status === "ask" && input !== "" && !input.endsWith(",") } : {})} />
    </div>
  );
}
