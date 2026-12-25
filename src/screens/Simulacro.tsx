// Simulacro de entrevista (hito E): una persona, tres partes con reloj y una evaluación al final.
// Las habladas y el caso usan el mismo Drill; la estimación es la pantalla nueva (supuestos, cuenta y dato real).
// Cada parte terminada queda guardada: si sales, hoy se sigue en la que falta.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { DATO_BY_ID } from "../content/datos";
import { EST_BY_ID, type EstDef } from "../content/estimaciones";
import { LESSONS } from "../content/lessons";
import { roughText } from "../core/calibra";
import { CASES, CASE_BY_ID, clock, gradeCase, type CaseDef, type CaseGrade } from "../core/casos";
import { verdictOk } from "../core/conversa";
import { FACT_BY_ID, fmt } from "../core/facts";
import { typedNumber } from "../core/generators";
import { resumeClock } from "../core/sesion";
import { rng } from "../core/session";
import {
  EST_GOAL_MS, EST_NEAR, HOSTS, LEVEL_TEXT, LINES, PARTS, SIM_ON_TIME_MS, SIM_SPOKEN, allPicked, casesReady, estChain, estMisses, estOff, estReal, estSteps,
  estTotal, evaluate, judgeEst, offText, partOf, simHistory, startPicks, type CasoResult, type EstResult, type Next, type Report, type Sim, type SimPlan, type SpokenResult,
} from "../core/simulacro";
import type { Progress } from "../core/storage";
import { Drill, Prompt, earDrill, type DrillResult } from "../ui/Drill";
import { haptic } from "../ui/haptics";
import { IconCase, IconCheck, IconChevron, IconClose, IconTalk } from "../ui/icons";
import { Keypad } from "../ui/Keypad";
import { sfx } from "../ui/sound";
import { Speaker } from "../ui/Speaker";
import { useVisibility } from "../ui/useVisibility";
import { loadVoicePrefs, preloadVoice, speak, stopVoice, voiceSession } from "../ui/voz";
import { CaseOptions, CaseSheet, PaperSwitch, caseQuestions } from "./CasePlayer";

interface Props {
  progress: Progress;
  learned: (lessonId: string) => boolean;
  /** la ruta de entrevista: ordena lo que se sugiere aprender */
  order: readonly string[];
  /** arma uno nuevo con lo aprendido hasta ahora */
  build: () => SimPlan;
  day: () => string;
  /** el de hoy, a medias */
  open: Sim | null;
  /** uno terminado: se vuelve a su evaluación después de mirar una ficha */
  done: Sim | null;
  onAnswer: (r: DrillResult) => void;
  onEst: (e: EstDef, r: EstResult) => void;
  onCase: (def: CaseDef, g: CaseGrade, paper: boolean) => void;
  /** terminó una parte (con las tres, `report` trae la evaluación) */
  onPart: (s: Sim, report?: Report) => void;
  onNext: (n: Next, s: Sim) => void;
  /** al salir a medias, cuántas partes van */
  onExit: (parts?: number) => void;
}

type Phase = "intro" | "cue" | "play" | "report";

export function Simulacro({ progress, learned, order, build, day, open, done, onAnswer, onEst, onCase, onPart, onNext, onExit }: Props) {
  const host = HOSTS[loadVoicePrefs().who === "alex" ? "alex" : "dora"];
  const [sim, setSim] = useState<Sim | null>(done);
  const [phase, setPhase] = useState<Phase>(done ? "report" : "intro");
  const [talking, setTalking] = useState(false);
  const [paper, setPaper] = useState(open?.paper ?? false);
  const token = useRef(0);

  useEffect(() => { void preloadVoice(); }, []);
  useEffect(() => () => { token.current++; stopVoice(); voiceSession(false); }, []);

  /** Quien entrevista dice algo; su avatar late mientras habla. */
  const say = useCallback((text: string) => {
    const tk = ++token.current;
    setTalking(true);
    void speak(text, undefined, { interrupt: true }).then(() => { if (tk === token.current) setTalking(false); });
  }, []);
  const hush = () => { token.current++; stopVoice(); setTalking(false); };

  const start = (half: Sim | null) => {
    const s: Sim = half ?? { day: day(), paper, plan: build(), spoken: null, est: null, caso: null };
    setSim(s);
    setPhase("cue");
    say(LINES[partOf(s)]);
  };

  /** Una parte lista: se guarda y viene la que sigue, o la evaluación. */
  const finish = (s: Sim) => {
    setSim(s);
    const part = partOf(s);
    onPart(s, part === 3 ? evaluate(s, order) : undefined);
    setPhase(part === 3 ? "report" : "cue");
    say(LINES[part]);
  };

  if (phase === "intro" || !sim) {
    return <Intro host={host.name} progress={progress} learned={learned} open={open} paper={paper} onPaper={setPaper} onStart={start} onExit={() => onExit()} />;
  }
  if (phase === "report") {
    return <Evaluation sim={sim} report={evaluate(sim, order)} host={host.name} talking={talking} fresh={sim !== done} progress={progress} onNext={(n) => onNext(n, sim)} onAgain={() => { hush(); setSim(null); setPhase("intro"); }} onExit={() => onExit()} />;
  }

  const part = partOf(sim);
  const exit = () => onExit(part);
  if (phase === "cue") {
    return (
      <div className="drill">
        <Top title={`Parte ${part + 1} de 3`} onExit={exit} />
        <div className="lesson-body sim-cue">
          <Rail part={part} />
          <div className="sim-host" key={part}>
            <Speaker name={host.name} talking={talking} size={112} />
            <span className="talk-who"><b>{host.name}</b><small>{host.role}</small></span>
            <p className="sim-line">{LINES[part]}</p>
          </div>
          <div className="sim-brief">
            <h2 className="card-title">{PARTS[part]}</h2>
            <p className="muted">{[
              `${SIM_SPOKEN} cuentas que solo se oyen. A tiempo es bajo ${SIM_ON_TIME_MS / 1000} segundos. Los pasos se revisan al final.`,
              "Elige un supuesto por línea, saca el total y compáralo con el dato real. Lo primero es que cada supuesto tenga sentido.",
              "Lee, plantea y calcula. El reloj parte después del enunciado y al final dices qué significa el número.",
            ][part]}</p>
          </div>
        </div>
        <div className="lesson-foot"><button className="btn block" onClick={() => { hush(); setPhase("play"); }}>Vamos</button></div>
      </div>
    );
  }

  if (part === 0) {
    return (
      <Drill
        questions={sim.plan.spoken.map(earDrill)} mode="simulacro" fastMs={SIM_ON_TIME_MS} host={host.name} onAnswer={onAnswer} onExit={exit}
        onFinish={(rs) => finish({ ...sim, spoken: rs.map((r): SpokenResult => ({ ok: r.ok, ms: r.ms, skipped: r.skipped, ...(r.typed !== undefined ? { typed: r.typed } : {}) })) })}
      />
    );
  }
  if (part === 1) {
    const e = EST_BY_ID[sim.plan.est];
    return <Estimate e={e} host={host.name} talking={talking} say={say} onSettled={(r) => onEst(e, r)} onDone={(est) => finish({ ...sim, est })} onExit={exit} />;
  }
  return <Caso def={CASE_BY_ID[sim.plan.caso]} paper={sim.paper} host={host.name} onAnswer={onAnswer} onGraded={(g) => onCase(CASE_BY_ID[sim.plan.caso], g, sim.paper)} onDone={(caso) => finish({ ...sim, caso })} onExit={exit} />;
}

const Top = ({ title, onExit, right }: { title: string; onExit: () => void; right?: React.ReactNode }) => (
  <div className="drill-top">
    <button className="close" onClick={onExit} aria-label="Salir"><IconClose /></button>
    <span className="eyebrow" style={{ flex: 1, textAlign: "center" }}>{title}</span>
    <span className="drill-count num">{right}</span>
  </div>
);

/** Las tres partes: las listas, la actual y las que faltan. */
const Rail = ({ part }: { part: number }) => (
  <div className="sim-rail" aria-hidden="true">
    {PARTS.map((p, k) => <span key={p} className={k < part ? "done" : k === part ? "now" : ""}><i>{k < part ? <IconCheck /> : k + 1}</i></span>)}
  </div>
);

// ---------------------------------------------------------------- portada

function Intro({ host, progress, learned, open, paper, onPaper, onStart, onExit }: {
  host: string; progress: Progress; learned: (id: string) => boolean; open: Sim | null; paper: boolean; onPaper: (on: boolean) => void;
  onStart: (half: Sim | null) => void; onExit: () => void;
}) {
  const ready = casesReady(learned);
  const past = simHistory(progress.log).slice(-8);
  const lastOne = past[past.length - 1];
  return (
    <div className="drill">
      <Top title="Entrevista" onExit={onExit} />
      <div className="lesson-body mode-intro">
        <div className="sim-hero">
          <Speaker name={host} talking size={76} />
          <div>
            <h2 className="title-xl" style={{ fontSize: 30 }}>Simulacro de entrevista</h2>
            <p className="muted">{host} te entrevista de principio a fin. Tres partes, unos 8 minutos.</p>
          </div>
        </div>

        {open && (
          <section className="card hero sim-half">
            <span className="pill accent">A medias</span>
            <Rail part={partOf(open)} />
            <p className="muted">Sigues en {PARTS[partOf(open)].toLowerCase()}. Lo que ya respondiste está guardado.</p>
          </section>
        )}

        <ol className="sim-parts">
          <li><span className="sim-ico"><IconTalk /></span><span><b>Preguntas habladas</b><small>{SIM_SPOKEN} cuentas cortas, sin verlas escritas</small></span><em className="num">10 s</em></li>
          <li><span className="sim-ico num">≈</span><span><b>Estimación</b><small>Tus supuestos contra un dato real</small></span><em className="num">{clock(EST_GOAL_MS)}</em></li>
          <li><span className="sim-ico"><IconCase /></span><span><b>Mini caso</b><small>De 3 a 5 pasos y una conclusión</small></span><em className="num">1 a 2 min</em></li>
        </ol>

        <div className="card sim-cover">
          <div className="row between"><span className="eyebrow">Casos con todo aprendido</span><b className="num" style={{ whiteSpace: "nowrap" }}>{ready} de {CASES.length}</b></div>
          <div className="sim-cells" aria-hidden="true">{CASES.map((c, k) => <i key={c.id} className={k < ready ? "on" : ""} />)}</div>
          <p className="small muted">{ready === CASES.length ? "Ya tienes las técnicas de todos: puede tocarte cualquiera." : ready ? "Te toca uno de esos. En lo demás, lo que no has aprendido no resta: queda anotado." : "Te toca el que menos técnicas nuevas pide. Lo que no has aprendido no resta: queda anotado para aprenderlo."}</p>
        </div>

        {past.length > 0 && (
          <div className="card sim-past">
            <div className="row between"><span className="eyebrow">Tus simulacros</span><span className="small muted">Último: {lastOne.ok} de {lastOne.counted} bien</span></div>
            <div className="sim-bars" role="img" aria-label={`Cuentas bien en los últimos ${past.length}: ${past.map((p) => `${p.ok} de ${p.counted}`).join(", ")}`}>
              {past.map((p) => {
                const pct = p.counted ? Math.round((p.ok / p.counted) * 100) : 0;
                return <span key={p.at} className={p.passed ? "pass" : ""}><b className="num">{pct}%</b><i style={{ height: `${Math.max(6, pct * 0.56)}px` }} /></span>;
              })}
            </div>
            {past.some((p) => p.passed) && <p className="small muted">En dorado, los que habrías pasado.</p>}
          </div>
        )}

        {!open && <PaperSwitch on={paper} onChange={onPaper} text={paper ? "Para la estimación y el caso, como suele permitirse. El récord del caso va aparte." : "Todo de cabeza. El caso cuenta para Máquina."} />}
      </div>
      <div className="lesson-foot mode-foot">
        {open && <button className="btn block" onClick={() => onStart(open)}>Seguir</button>}
        <button className={`btn block${open ? " ghost" : ""}`} onClick={() => onStart(null)}>{open ? "Empezar otro" : "Empezar"}</button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- estimación

const typedText = (s: string) => {
  const [int, dec] = s.split(",");
  const head = int.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return dec === undefined ? head : `${head},${dec}`;
};

/** Milisegundos desde que se montó, sin contar la app escondida. Se congela con `stop`. */
function useStopwatch(running: boolean) {
  const t0 = useRef(performance.now());
  const hidden = useRef(0);
  const [ms, setMs] = useState(0);
  useVisibility(() => { hidden.current = performance.now(); }, () => { t0.current = resumeClock(t0.current, hidden.current, performance.now()); });
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setMs(performance.now() - t0.current), 200);
    return () => clearInterval(id);
  }, [running]);
  return { ms, read: () => Math.round(performance.now() - t0.current) };
}

function Estimate({ e, host, talking, say, onSettled, onDone, onExit }: {
  e: EstDef; host: string; talking: boolean; say: (t: string) => void; onSettled: (r: EstResult) => void; onDone: (r: EstResult) => void; onExit: () => void;
}) {
  const [picks, setPicks] = useState(() => startPicks(e));
  const [step, setStep] = useState<"armar" | "calcular" | "ver">("armar");
  const [input, setInput] = useState("");
  const [result, setResult] = useState<EstResult | null>(null);
  const watch = useStopwatch(step !== "ver");
  const inputRef = useRef("");
  useEffect(() => { say(e.ask); }, [e, say]);

  const write = (v: string) => { inputRef.current = v; setInput(v); };
  const onDigit = useCallback((d: string) => {
    if (d === "," && inputRef.current.includes(",")) return;
    const v = (inputRef.current + (d === "," && !inputRef.current ? "0," : d)).slice(0, 12);
    if (/^0\d/.test(v)) return;
    write(v);
  }, []);
  const onDelete = useCallback(() => write(inputRef.current.slice(0, -1)), []);

  const settle = (typed: number | null) => {
    if (!allPicked(picks) || result) return;
    const verdict = judgeEst(e, picks, typed);
    const r: EstResult = { picks, typed, verdict, ms: watch.read() };
    setResult(r);
    setStep("ver");
    onSettled(r);
    if (verdictOk(verdict)) sfx.ok(3); else { sfx.bad(); haptic("bad"); }
  };
  const onEnter = () => { if (input && !input.endsWith(",")) settle(typedNumber(input)); };

  const chain = estChain(e, picks);
  const Chain = (
    <div className="sim-chain num" aria-label="Tu cuenta">
      {chain.map((c, k) => <span key={k}>{c.op && <em>{c.op}</em>}{c.text ?? <i className="sim-blank" />}</span>)}
    </div>
  );
  const time = <span className={`drill-clock${watch.ms > EST_GOAL_MS ? " over" : ""}`}>{clock(result?.ms ?? watch.ms)}<small> / {clock(EST_GOAL_MS)}</small></span>;
  const ask = (
    <div className="sim-ask">
      <Speaker name={host} talking={talking} size={44} />
      <h2>{e.ask}</h2>
    </div>
  );

  if (step === "ver" && result) return <Reveal e={e} r={result} time={time} onDone={() => onDone(result)} onExit={onExit} />;

  if (step === "calcular") {
    return (
      <div className="drill">
        <Top title={PARTS[1]} onExit={onExit} right={time} />
        <div className="sim-calc">
          {ask}
          <div className="sim-calc-mid">
            {Chain}
            <div className="answer num talk-input">{typedText(input)}<span className="caret" />{e.unit && <span className="unit word">{e.unit}</span>}</div>
            <div className="under">
              <button className="skip-link" onClick={() => setStep("armar")}>Cambiar supuestos</button>
              <button className="skip-link" onClick={() => settle(null)}>No sé</button>
            </div>
          </div>
        </div>
        <Keypad onDigit={onDigit} onDelete={onDelete} comma onEnter={onEnter} ready={input !== "" && !input.endsWith(",")} />
      </div>
    );
  }

  const full = allPicked(picks);
  return (
    <div className="drill">
      <Top title={PARTS[1]} onExit={onExit} right={time} />
      <div className="lesson-body sim-build">
        {ask}
        <div className="sim-factors">
          {e.factors.map((f, k) => {
            const given = f.options.length === 1;
            return (
              <div key={f.label} className={`sim-factor${given ? " given" : ""}`} role="group" aria-label={f.label}>
                <span className="sim-label">{k > 0 && <em className="num">{f.op}</em>}{f.label}</span>
                {given ? <b className="num">{f.options[0].text}</b> : (
                  <span className="sim-opts">
                    {f.options.map((o, i) => (
                      <button key={o.text} aria-pressed={picks[k] === i} onClick={() => { sfx.tap(); haptic("tap"); setPicks((p) => p.map((x, j) => (j === k ? i : x))); }}>{o.text}</button>
                    ))}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
      <div className="lesson-foot sim-build-foot">
        {Chain}
        <button className="btn block" disabled={!full} onClick={() => setStep("calcular")}>{full ? "Calcular" : "Elige un supuesto por línea"}</button>
      </div>
    </div>
  );
}

/** Dónde quedó el total contra el dato real, en una regla de ceros: la franja verde es "a menos de 2 veces". */
function OffScale({ off, under, mine, real }: { off: number; under: boolean; mine: string; real: string }) {
  const reach = 1.3; // la regla llega hasta 20 veces para cada lado
  const x = Math.max(-1, Math.min(1, (Math.log10(off) / reach) * (under ? -1 : 1)));
  const at = (k: number) => 50 + (Math.log10(k) / reach) * 50;
  const ok = off <= EST_NEAR;
  return (
    <div className={`sim-scale${ok ? " ok" : ""}`} role="img" aria-label={`Tu total: ${mine}. Dato real: ${real}.`}>
      <span className="sim-mine num" style={{ "--x": `${50 + x * 46}%` } as React.CSSProperties}>{mine}</span>
      <div className="sim-track">
        <i className="sim-zone" style={{ left: `${at(1 / EST_NEAR)}%`, right: `${100 - at(EST_NEAR)}%` }} />
        <i className="sim-real" />
        <i className="sim-dot" style={{ "--x": `${50 + x * 50}%` } as React.CSSProperties} />
      </div>
      <div className="sim-ticks num" aria-hidden="true">
        {[[1 / 10, "÷10"], [1 / 2, "÷2"], [2, "×2"], [10, "×10"]].map(([k, t]) => <span key={t} style={{ left: `${at(k as number)}%` }}>{t}</span>)}
        <span className="real" style={{ left: "50%" }}>real</span>
      </div>
    </div>
  );
}

function Reveal({ e, r, time, onDone, onExit }: { e: EstDef; r: EstResult; time: React.ReactNode; onDone: () => void; onExit: () => void }) {
  const d = DATO_BY_ID[e.id];
  const total = estTotal(e, r.picks), real = estReal(e), off = estOff(e, r.picks);
  const ok = verdictOk(r.verdict);
  const misses = estMisses(e, r.picks);
  const withUnit = (x: number) => `${roughText(x)}${e.unit ? ` ${e.unit}` : ""}`;
  return (
    <div className="drill">
      <Top title={PARTS[1]} onExit={onExit} right={time} />
      <div className="lesson-body sim-reveal">
        <div className="sim-big">
          <span className="eyebrow">{e.ask}</span>
          <b className="num">{d.approx ? "unos " : ""}{withUnit(real)}</b>
          <span className={`pill ${off <= EST_NEAR ? "good" : "accent"}`}>{offText(off)}</span>
        </div>
        <OffScale off={off} under={total < real} mine={withUnit(total)} real={withUnit(real)} />

        <div className="card sim-check">
          <span className={`sim-tag ${ok ? "ok" : "bad"}`}>{ok ? <IconCheck /> : <IconClose />}<span><b>La cuenta</b><small>{ok ? "Bien resuelta con tus supuestos" : r.verdict === "zeros" ? `Dígitos bien, ceros mal: escribiste ${fmt(r.typed!)}` : r.typed === null ? "Sin respuesta" : `Escribiste ${fmt(r.typed)}`}</small></span></span>
          <div className="sim-steps num">{estSteps(e, r.picks).map((s) => <span key={s}>{s}</span>)}</div>
        </div>

        <div className="card sim-why">
          <span className="eyebrow">{misses.length ? "Lo que alejó tu total" : "Tus supuestos, uno por uno"}</span>
          {(misses.length ? misses.map((m) => m.f) : e.factors.filter((f) => f.options.length > 1)).map((f) => (
            <p key={f.label}><b>{f.label}: <span className="num">{f.options[f.good].text}</span></b><span className="muted">{f.why}</span></p>
          ))}
          <p className="small muted">El total es un dato. Los supuestos son un camino razonable, no el único.</p>
          <a className="cb-source" href={d.url} target="_blank" rel="noreferrer">Fuente: {d.source}{d.year && !d.source.includes(d.year) ? `, ${d.year}` : ""} ↗</a>
        </div>
      </div>
      <div className="lesson-foot"><button className="btn block" onClick={onDone}>Seguir</button></div>
    </div>
  );
}

// ---------------------------------------------------------------- caso

function Caso({ def, paper, host, onAnswer, onGraded, onDone, onExit }: {
  def: CaseDef; paper: boolean; host: string; onAnswer: (r: DrillResult) => void; onGraded: (g: CaseGrade) => void; onDone: (r: CasoResult) => void; onExit: () => void;
}) {
  const [seed] = useState(() => Date.now());
  const run = useMemo(() => def.make(rng(seed)), [def, seed]);
  const questions = useMemo(() => caseQuestions(def, run, paper), [def, run, paper]);
  const [step, setStep] = useState<"leer" | "pasos" | "cierre">("leer");
  const [results, setResults] = useState<DrillResult[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const [out, setOut] = useState<CasoResult | null>(null);

  if (step === "pasos") {
    return <Drill questions={questions} mode="caso" fastMs={def.goalMs / run.steps.length / 2} goalMs={def.goalMs} onAnswer={onAnswer} onExit={onExit} onFinish={(rs) => { setResults(rs); setStep("cierre"); }} />;
  }
  if (step === "leer") {
    return (
      <div className="drill">
        <Top title={PARTS[2]} onExit={onExit} right={clock(def.goalMs)} />
        <div className="lesson-body case-brief">
          <h2 className="title-xl" style={{ fontSize: 28 }}>{def.title}</h2>
          <CaseSheet run={run} />
        </div>
        <div className="lesson-foot"><button className="btn block" onClick={() => setStep("pasos")}>Empezar · el reloj parte</button></div>
      </div>
    );
  }
  const pick = (k: number) => {
    if (picked !== null) return;
    setPicked(k);
    const ok = k === run.conclusion.correct;
    if (ok) sfx.ok(1); else { sfx.bad(); haptic("bad"); }
    const g = gradeCase(results, ok, def.goalMs);
    onGraded(g);
    setOut({ steps: results.map((r, i) => ({ title: run.steps[i].title, ok: r.ok, ms: r.ms })), conclusionOk: ok, ms: g.ms });
  };
  return (
    <div className="drill">
      <Top title={PARTS[2]} onExit={onExit} />
      <div className="lesson-body case-concl">
        <div className="sim-ask"><Speaker name={host} talking={false} size={44} /><h2>¿Y eso qué significa?</h2></div>
        <CaseOptions run={run} picked={picked} onPick={pick} />
      </div>
      {out && <div className="lesson-foot"><button className="btn block" onClick={() => onDone(out)}>Ver mi evaluación</button></div>}
    </div>
  );
}

// ---------------------------------------------------------------- evaluación

/** La respuesta con su unidad: "55%", "128 millones". */
const conUnidad = (x: number, unit?: string) => `${fmt(x)}${!unit ? "" : unit === "%" ? "%" : ` ${unit}`}`;

const byId = (id: string) => LESSONS.find((l) => l.id === id)!;

function nextText(n: Next): { icon: string; title: string; sub: string } {
  if (n.kind === "caso") return { icon: CASE_BY_ID[n.id].icon, title: CASE_BY_ID[n.id].title, sub: "Repetir el caso, con números nuevos" };
  if (n.kind === "tabla") { const f = FACT_BY_ID[n.id]; return { icon: f.pow ? `${f.a}ⁿ` : "×", title: f.pow ? `${f.a} a la ${f.b}` : `${f.a} × ${f.b}`, sub: "Ver cómo se calcula y practicarla" }; }
  const l = byId(n.id);
  return { icon: l.icon, title: l.title, sub: n.kind === "aprender" ? `Aprender, ${l.minutes} min` : "Repasar esta técnica" };
}

function Evaluation({ sim, report: r, host, talking, fresh, progress, onNext, onAgain, onExit }: {
  sim: Sim; report: Report; host: string; talking: boolean; fresh: boolean; progress: Progress; onNext: (n: Next) => void; onAgain: () => void; onExit: () => void;
}) {
  const [detail, setDetail] = useState(false);
  useEffect(() => { if (fresh && r.passed) sfx.milestone(); }, [fresh, r.passed]);
  const e = EST_BY_ID[sim.plan.est], caso = sim.caso!, est = sim.est!;
  const past = simHistory(progress.log);
  return (
    <div className="drill">
      <Top title="Evaluación" onExit={onExit} />
      <div className="lesson-body sim-eval">
        <div className={`sim-verdict${r.passed ? " pass" : ""}`}>
          <Speaker name={host} talking={talking} size={64} />
          <h2 className="title-xl">{r.title}</h2>
          <p className="muted">{r.body}</p>
        </div>

        <div className="card sim-crits">
          {r.criteria.map((c, k) => (
            <div key={c.id} className={`sim-crit l${c.level}`} style={{ animationDelay: `${150 + k * 120}ms` }}>
              <span className="row between"><b>{c.title}</b><em>{LEVEL_TEXT[c.level]}</em></span>
              <span className="sim-meter" aria-hidden="true">{[0, 1, 2].map((i) => <i key={i} className={i <= c.level ? "on" : ""} />)}</span>
              <small>{c.line}</small>
            </div>
          ))}
          <span className="small muted sim-total">Tu tiempo respondiendo: <span className="num">{clock(r.ms)}</span>{past.length > 1 ? `. Van ${past.length} simulacros.` : ""}</span>
        </div>

        {r.next.length > 0 && (
          <div className="case-list">
            <span className="eyebrow">Lo que más te conviene ahora</span>
            {r.next.map((n) => {
              const t = nextText(n);
              return (
                <button key={n.kind + n.id} className="case-row" onClick={() => onNext(n)}>
                  <span className="case-icon num" aria-hidden="true">{t.icon}</span>
                  <span className="node-text"><b>{t.title}</b><span className="small muted">{t.sub}</span></span>
                  <IconChevron />
                </button>
              );
            })}
          </div>
        )}

        <div className="card sim-detail">
          <button className="row between" aria-expanded={detail} onClick={() => setDetail((v) => !v)}><b>Respuesta por respuesta</b><span className={`sim-chev${detail ? " open" : ""}`}><IconChevron /></span></button>
          {detail && (
            <>
              <span className="eyebrow">{PARTS[0]}</span>
              {sim.plan.spoken.map((q, k) => {
                const a = sim.spoken![k];
                return (
                  <div key={k} className={`sim-row${a.ok ? " ok" : " bad"}`}>
                    <span className="sim-q num">{q.display?.lead && <small>{q.display.lead}</small>}<Prompt q={q} /></span>
                    <span className="sim-a num">{a.typed === undefined && !a.ok ? "No sé" : conUnidad(a.ok ? q.answer : a.typed!, q.display?.unit)}</span>
                    {a.ok ? <small>{clock(a.ms)}{a.ms > SIM_ON_TIME_MS ? ", sobre 10 s" : ""}</small> : <span className="sim-steps num">{q.steps.map((s, i) => <span key={i}>{s}</span>)}</span>}
                  </div>
                );
              })}
              <span className="eyebrow">{PARTS[1]}</span>
              <div className={`sim-row${verdictOk(est.verdict) ? " ok" : " bad"}`}>
                <span className="sim-q txt">{DATO_BY_ID[e.id].short}</span>
                <span className="sim-a num">{est.typed === null ? "No sé" : est.typed >= 1e5 ? fmt(est.typed) : conUnidad(est.typed, e.unit)}</span>
                <small>{clock(est.ms)}. {verdictOk(est.verdict) ? "" : `Con tus supuestos daba ${roughText(estTotal(e, est.picks))}. `}{offText(estOff(e, est.picks))}</small>
              </div>
              <span className="eyebrow">{CASE_BY_ID[sim.plan.caso].title}</span>
              {caso.steps.map((s) => (
                <div key={s.title} className={`sim-row${s.ok ? " ok" : " bad"}`}><span className="sim-q txt">{s.title}</span><span className="sim-a num">{clock(s.ms)}</span></div>
              ))}
              <div className={`sim-row${caso.conclusionOk ? " ok" : " bad"}`}><span className="sim-q txt">Conclusión</span><span className="sim-a">{caso.conclusionOk ? "Bien" : "No"}</span></div>
            </>
          )}
        </div>
      </div>
      <div className="lesson-foot row" style={{ gap: 10 }}>
        <button className="btn ghost" style={{ flex: 1 }} onClick={onAgain}>Hacer otro</button>
        <button className="btn" style={{ flex: 1 }} onClick={onExit}>Terminar</button>
      </div>
    </div>
  );
}

/** La puerta al simulacro, en Hoy y al final de los mini casos en Aprender. */
export function SimEntry({ log, open, onTap }: { log: Progress["log"]; open: Sim | null; onTap: () => void }) {
  const past = simHistory(log);
  const last = past[past.length - 1];
  return (
    <button className="tc-entry sim-entry" onClick={onTap}>
      <span>
        <b>Simulacro de entrevista</b>
        <small>{open ? `A medias: sigue en ${PARTS[partOf(open)].toLowerCase()}` : last ? `Último: ${last.ok} de ${last.counted} bien${last.passed ? ", pasaste" : ""}` : "Te preguntan, estimas y resuelves un caso"}</small>
      </span>
      <Rail part={open ? partOf(open) : 0} />
    </button>
  );
}
