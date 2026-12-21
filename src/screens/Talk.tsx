// Conversación (hito 4·2): una persona habla y hace 3 preguntas encadenadas; se responde con el teclado.
// La pregunta queda escrita solo después de responder, como la transcripción de la reunión.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  CLOSE, SCENES, TALK_ON_TIME_MS, TALK_SCENES, TALK_TURNS, judge, median, reaction, scenesFor, spoken, talkKey, talkLast, talkRound, verdictOk,
  type PlayedScene, type Verdict,
} from "../core/conversa";
import { typedNumber } from "../core/generators";
import type { Progress } from "../core/storage";
import type { DrillResult } from "../ui/Drill";
import { haptic } from "../ui/haptics";
import { IconCheck, IconClose, IconTalk } from "../ui/icons";
import { Keypad } from "../ui/Keypad";
import { sfx } from "../ui/sound";
import { isIOS, speak, stopVoice, unlockVoice, voiceSession, voiceSupported } from "../ui/voz";

export interface TalkRoundResult {
  ok: number;
  onTime: number;
  total: number;
  ms: number;
}

interface Props {
  progress: Progress;
  learned: (lessonId: string) => boolean;
  /** escenas de la ronda anterior (para no repetirlas) */
  lastIds: string[];
  onAnswer: (r: DrillResult) => void;
  onRound: (r: TalkRoundResult) => void;
  onExit: () => void;
}

type Phase = "intro" | "run" | "over";
type Status = "listen" | "ask" | "react" | "end";

interface Msg {
  from: "them" | "me";
  text: string;
  /** pregunta todavía sin responder: no se ve escrita */
  hidden?: boolean;
  verdict?: Verdict;
  ms?: number;
}

interface TurnResult { scene: string; k: number; verdict: Verdict; ms: number }

const sec = (ms: number) => (ms / 1000).toFixed(1).replace(".", ",");
const typedText = (s: string) => {
  const [int, dec] = s.split(",");
  const head = int.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return dec === undefined ? head : `${head},${dec}`;
};
const initials = (name: string) => name.slice(0, 1).toUpperCase();

/** La persona que habla: inicial en un círculo, con anillos que laten mientras habla. */
function Speaker({ name, talking, size = 56 }: { name: string; talking: boolean; size?: number }) {
  return (
    <span className={`talk-avatar${talking ? " on" : ""}`} style={{ width: size, height: size, fontSize: size * 0.42 }} aria-hidden="true">
      <i /><i />
      <b>{initials(name)}</b>
    </span>
  );
}

const VERDICT_MARK: Record<Verdict, string> = { exact: "fast", close: "ok", zeros: "bad", bad: "bad", skip: "skip" };

export function Talk({ progress, learned, lastIds, onAnswer, onRound, onExit }: Props) {
  const [phase, setPhase] = useState<Phase>("intro");
  const [round, setRound] = useState<PlayedScene[]>([]);
  const [si, setSi] = useState(0);
  const [ti, setTi] = useState(0);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [status, setStatus] = useState<Status>("listen");
  const statusRef = useRef<Status>("listen");
  const [input, setInput] = useState("");
  const inputRef = useRef("");
  const [results, setResults] = useState<TurnResult[]>([]);
  const [voiceFailed, setVoiceFailed] = useState(false);
  const voiceFailedRef = useRef(false);
  const [elapsed, setElapsed] = useState(0);
  const t0 = useRef(0);
  const started = useRef(false);
  const roundT0 = useRef(0);
  const token = useRef(0);
  const scroller = useRef<HTMLDivElement>(null);

  const available = scenesFor(learned);
  const last = talkLast(progress.log);
  const setSt = (s: Status) => { statusRef.current = s; setStatus(s); };

  // al salir, el audio vuelve a obedecer el interruptor de silencio
  useEffect(() => () => { token.current++; stopVoice(); voiceSession(false); }, []);

  // la transcripción siempre muestra lo último
  useLayoutEffect(() => {
    const el = scroller.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [msgs, status]);

  // reloj de la pregunta en curso (parte cuando termina de hablar)
  useEffect(() => {
    if (status !== "ask") return;
    const id = setInterval(() => setElapsed(performance.now() - t0.current), 100);
    return () => clearInterval(id);
  }, [status]);

  /** Dice `text`; al terminar pasa a `after`. Si la voz no suena, se muestra escrito y se avisa. */
  const say = useCallback((text: string, after: Status) => {
    const tk = ++token.current;
    const done = () => {
      if (tk !== token.current) return;
      if (after === "ask") {
        if (!started.current) { started.current = true; t0.current = performance.now(); setElapsed(0); }
      }
      setSt(after);
    };
    if (!voiceSupported() || voiceFailedRef.current) {
      setMsgs((m) => m.map((x) => (x.hidden ? { ...x, hidden: false } : x)));
      done();
      return;
    }
    void speak(spoken(text)).then((r) => {
      if (tk !== token.current) return;
      if (r === "silent" || r === "error" || r === "none") {
        voiceFailedRef.current = true;
        setVoiceFailed(true);
        setMsgs((m) => m.map((x) => (x.hidden ? { ...x, hidden: false } : x)));
      }
      done();
    });
  }, []);

  const askTurn = useCallback((scene: PlayedScene, k: number, prefix: string) => {
    const q = scene.turns[k].text;
    started.current = false;
    inputRef.current = "";
    setInput("");
    setTi(k);
    setMsgs((m) => [...m, { from: "them", text: q, hidden: true }]);
    setSt("listen");
    say(prefix ? `${prefix} ${q}` : q, "ask");
  }, [say]);

  const beginScene = useCallback((r: PlayedScene[], s: number) => {
    setSi(s);
    setMsgs([]);
    // un respiro para que se vea quién habla antes de que hable
    setSt("listen");
    setTimeout(() => askTurn(r[s], 0, ""), 450);
  }, [askTurn]);

  const start = () => {
    unlockVoice("Hola.");
    const r = talkRound(available, Math.random, lastIds);
    setRound(r);
    setResults([]);
    voiceFailedRef.current = false;
    setVoiceFailed(false);
    roundT0.current = performance.now();
    setPhase("run");
    beginScene(r, 0);
  };

  const scene = round[si];
  const turn = scene?.turns[ti];

  const settle = useCallback((typed: number | null) => {
    if (!scene || !turn || statusRef.current !== "ask") return;
    const ms = Math.round(performance.now() - t0.current);
    const v = judge(typed, turn);
    const ok = verdictOk(v);
    onAnswer({
      key: talkKey(scene.scene.id, ti), a: 0, b: 0, answer: turn.answer, ok, ms, skipped: v === "skip", retry: false, mode: "conversa",
      ...(typed !== null && Number.isFinite(typed) ? { typed } : {}),
    });
    setResults((rs) => [...rs, { scene: scene.scene.id, k: ti, verdict: v, ms }]);
    if (ok) sfx.ok(1); else { sfx.bad(); haptic("bad"); }
    const reply = reaction(v, turn, si + ti);
    const lastTurn = ti === scene.turns.length - 1;
    const closing = lastTurn ? CLOSE[si % CLOSE.length] : "";
    setMsgs((m) => [
      ...m.map((x) => (x.hidden ? { ...x, hidden: false } : x)),
      { from: "me", text: typed === null ? "No sé" : `${typedText(inputRef.current)}${turn.unit === "%" ? "%" : turn.unit ? ` ${turn.unit}` : ""}`, verdict: v, ms },
      { from: "them", text: lastTurn ? `${reply} ${closing}` : reply },
    ]);
    setSt("react");
    if (lastTurn) {
      say(`${reply} ${closing}`, "end");
    } else {
      // la reacción y la pregunta siguiente van en la misma frase, como en una conversación
      setTimeout(() => askTurn(scene, ti + 1, reply), 350);
    }
  }, [scene, turn, ti, si, onAnswer, askTurn, say]);

  const again = () => {
    if (!turn || statusRef.current !== "ask") return;
    stopVoice();
    const tk = ++token.current;
    setSt("listen");
    void speak(spoken(turn.text), undefined, { interrupt: true }).then(() => { if (tk === token.current) setSt("ask"); });
  };

  const nextScene = () => {
    if (si + 1 < round.length) { beginScene(round, si + 1); return; }
    const all = results;
    onRound({ ok: all.filter((r) => verdictOk(r.verdict)).length, onTime: all.filter((r) => verdictOk(r.verdict) && r.ms <= TALK_ON_TIME_MS).length, total: all.length, ms: Math.round(performance.now() - roundT0.current) });
    sfx.done();
    setPhase("over");
  };

  const onDigit = useCallback((d: string) => {
    if (statusRef.current !== "ask") return;
    if (d === ",") {
      if (inputRef.current.includes(",")) return;
      if (inputRef.current === "") d = "0,";
    }
    const v = (inputRef.current + d).slice(0, 12);
    if (/^0\d/.test(v)) return;
    inputRef.current = v;
    setInput(v);
  }, []);
  const onDelete = useCallback(() => {
    if (statusRef.current !== "ask") return;
    inputRef.current = inputRef.current.slice(0, -1);
    setInput(inputRef.current);
  }, []);
  const onEnter = useCallback(() => {
    if (!inputRef.current || inputRef.current.endsWith(",")) return;
    settle(typedNumber(inputRef.current));
  }, [settle]);

  // ------------------------------------------------------------ intro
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
            <div className="talk-hero-art" aria-hidden="true">
              <span className="talk-bubble a">¿Cuánto facturamos?</span>
              <span className="talk-bubble b num">14,7<br />millones</span>
            </div>
            <div>
              <h2 className="title-xl" style={{ fontSize: 30 }}>Conversación</h2>
              <p className="muted">En una reunión las preguntas vienen encadenadas y sin papel. Una persona te habla, haces la cuenta y respondes; ella sigue desde el número correcto.</p>
            </div>
          </div>

          <ol className="case-plan">
            <li><span className="num">1</span><span><b>Escucha la escena</b><small>Las cifras no se ven: retenlas. "Otra vez" repite la pregunta, pero el reloj sigue.</small></span></li>
            <li><span className="num">2</span><span><b>Responde aproximado</b><small>Vale ±5% (±1 punto si es un %). Si pide millones, sirve 14,7 o la cifra entera.</small></span></li>
            <li><span className="num">3</span><span><b>A tiempo es bajo 10 s</b><small>Es la pausa que se aguanta en una reunión antes de que alguien saque la calculadora.</small></span></li>
          </ol>

          <div className="card talk-cast">
            <span className="eyebrow">Quién te puede hablar</span>
            <div className="talk-cast-grid">
              {SCENES.map((s) => {
                const on = available.includes(s);
                return (
                  <div key={s.id} className={`talk-person${on ? "" : " off"}`}>
                    <Speaker name={s.who} talking={false} size={38} />
                    <span><b>{s.who}</b><small>{on ? s.place : `Con ${s.needs?.includes("moic") ? "MOIC a TIR" : "Regla del 72"}`}</small></span>
                  </div>
                );
              })}
            </div>
          </div>

          {isIOS() && (
            <span className="voice-tip small">
              <IconTalk />
              <span>Usa la voz y la velocidad de <b>De oído</b>. Si no oyes nada, revisa el interruptor de silencio.</span>
            </span>
          )}
          <p className="small muted">Es práctica: no cambia la fecha de tus repasos.</p>
        </div>
        <div className="lesson-foot" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {last && <span className="small muted" style={{ textAlign: "center" }}>Última ronda: {last.ok} de {last.total} bien · {last.onTime} a tiempo</span>}
          <button className="btn block" onClick={start}>Empezar · {TALK_SCENES} escenas</button>
        </div>
      </div>
    );
  }

  // ------------------------------------------------------------ final
  if (phase === "over") {
    const ok = results.filter((r) => verdictOk(r.verdict));
    const onTime = ok.filter((r) => r.ms <= TALK_ON_TIME_MS);
    const med = median(results.filter((r) => r.verdict !== "skip").map((r) => r.ms));
    return (
      <div className="drill">
        <div className="drill-top">
          <button className="close" onClick={onExit} aria-label="Salir"><IconClose /></button>
          <span className="eyebrow" style={{ flex: 1, textAlign: "center" }}>Conversación</span>
          <span className="drill-count" />
        </div>
        <div className="lesson-body mode-intro pr-over">
          <span className="eyebrow" style={{ textAlign: "center" }}>Bien respondidas</span>
          <div className="pr-score num">{ok.length}<small className="talk-of"> de {results.length}</small></div>
          <div className="stats3">
            <div className="stat"><b>{onTime.length}</b><span>a tiempo (bajo 10 s)</span></div>
            <div className="stat"><b>{med ? sec(med) : "–"}</b><span>segundos, la mediana</span></div>
            <div className="stat"><b>{results.filter((r) => r.verdict === "exact").length}</b><span>exactas</span></div>
          </div>
          <div className="case-list">
            {round.map((p) => (
              <div key={p.scene.id} className="case-row talk-row">
                <Speaker name={p.scene.who} talking={false} size={44} />
                <span className="node-text wrap">
                  <b>{p.scene.place}</b>
                  <span className="small muted">{p.scene.who} · {p.scene.role}</span>
                </span>
                <span className="beads talk-beads">
                  {results.filter((r) => r.scene === p.scene.id).map((r) => <i key={r.k} className={`bead ${VERDICT_MARK[r.verdict]}`} />)}
                </span>
              </div>
            ))}
          </div>
          {results.some((r) => r.verdict === "zeros") && <span className="small muted">Hubo un error de ceros: di la cifra en voz alta con su unidad ("catorce coma siete millones") antes de escribirla.</span>}
        </div>
        <div className="lesson-foot" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <button className="btn block" onClick={start}>Otra ronda</button>
          <button className="btn block ghost" onClick={onExit}>Listo</button>
        </div>
      </div>
    );
  }

  // ------------------------------------------------------------ escena
  if (!scene || !turn) return null;
  const talking = status === "listen" || status === "react";
  const over = status === "ask" && elapsed > TALK_ON_TIME_MS;
  return (
    <div className="drill talk">
      <div className="drill-top">
        <button className="close" onClick={onExit} aria-label="Salir"><IconClose /></button>
        <span className="eyebrow" style={{ flex: 1, textAlign: "center" }}>Escena {si + 1} de {round.length}</span>
        <span className="drill-count num">{Math.min(ti + 1, TALK_TURNS)}/{TALK_TURNS}</span>
      </div>
      <div className="talk-head" key={scene.scene.id}>
        <Speaker name={scene.scene.who} talking={talking} />
        <span className="talk-who">
          <span className="eyebrow">{scene.scene.place}</span>
          <b>{scene.scene.who}</b>
          <small>{scene.scene.role}</small>
        </span>
      </div>
      <div className="talk-log" ref={scroller}>
        {msgs.map((m, k) => (
          m.from === "them" ? (
            <div key={k} className={`talk-msg them${m.hidden ? " hidden" : ""}`}>
              {m.hidden ? (
                <span className="talk-listen">
                  <span className="talk-dots" aria-hidden="true"><i /><i /><i /></span>
                  {status === "listen" ? "Escucha…" : "Haz la cuenta"}
                </span>
              ) : m.text}
            </div>
          ) : (
            <div key={k} className={`talk-msg me ${m.verdict ? VERDICT_MARK[m.verdict] : ""}`}>
              <span className="num">{m.text}</span>
              {m.verdict && verdictOk(m.verdict) && <IconCheck />}
              {m.ms !== undefined && <small className={m.ms <= TALK_ON_TIME_MS && m.verdict && verdictOk(m.verdict) ? "on" : ""}>{sec(m.ms)} s</small>}
            </div>
          )
        ))}
        {voiceFailed && <span className="pr-time wrap talk-warn">No se oyó la voz: sube el volumen o saca el modo silencio. Mientras, la pregunta va escrita.</span>}
      </div>
      <div className="talk-answer">
        {status === "end" ? (
          <button className="btn block" onClick={nextScene}>{si + 1 < round.length ? "Siguiente escena" : "Ver cómo te fue"}</button>
        ) : (
          <>
            <div className={`answer num talk-input${status !== "ask" ? " wait" : ""}`}>
              {typedText(input)}
              {status === "ask" && <span className="caret" />}
              {turn.unit && <span className={`unit${turn.unit.length > 2 ? " word" : ""}`}>{turn.unit}</span>}
            </div>
            <div className="under">
              {status === "ask" && <span className={`talk-clock num${over ? " over" : ""}`}>{sec(elapsed)} s</span>}
              {status === "ask" && voiceSupported() && !voiceFailed && <button className="ear-again" onClick={again}>Otra vez</button>}
              {status === "ask" && <button className="skip-link" onPointerDown={(e) => { e.preventDefault(); settle(null); }}>No sé</button>}
            </div>
          </>
        )}
      </div>
      {status !== "end" && (
        <Keypad onDigit={onDigit} onDelete={onDelete} comma disabled={status !== "ask"} onEnter={onEnter} ready={status === "ask" && input !== "" && !input.endsWith(",")} />
      )}
    </div>
  );
}
