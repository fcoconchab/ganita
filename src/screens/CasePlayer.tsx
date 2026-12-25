// Mini caso (hito 3b·1): enunciado con datos → pasos encadenados con reloj total → "¿y eso significa que…?" → resultado.
// La única pantalla nueva del tipo Caso: los casos son datos (src/core/casos.ts) y los pasos usan el mismo Drill.
import { useMemo, useRef, useState } from "react";
import { caseStepKey, clock, gradeCase, type CaseDef, type CaseGrade, type CaseRun, type StepResult } from "../core/casos";
import { fmt } from "../core/facts";
import { rng } from "../core/session";
import { Beads, Drill, markOf, type DrillQuestion, type DrillResult } from "../ui/Drill";
import { IconCheck, IconClose } from "../ui/icons";
import { haptic } from "../ui/haptics";
import { sfx } from "../ui/sound";

/** "%" y "x" van pegados al número (2,5% · 3x); las palabras, con espacio (75 millones). */
const unitText = (u?: string) => (!u ? "" : u === "%" || u === "x" ? u : ` ${u}`);

interface Props {
  def: CaseDef;
  /** mejor tiempo aprobado antes de este intento (de cabeza o con papel) */
  bestOf: (paper: boolean) => number | null;
  onAnswer?: (r: DrillResult) => void;
  /** el intento terminó: se guarda en el registro */
  onGraded: (g: CaseGrade, paper: boolean) => void;
  onExit: () => void;
}

type Phase = "brief" | "steps" | "conclusion" | "result";

/** Espacios duros alrededor de ×, ÷, − y + para que una fórmula no se corte entre líneas. */
const keepTogether = (t: string) => t.replace(/ ([×÷−+=→]) /g, "\u00a0$1\u00a0");

/** Los pasos de un caso como preguntas del Drill. */
export const caseQuestions = (def: CaseDef, run: CaseRun, paper: boolean): DrillQuestion[] => run.steps.map((s, k) => {
  const p = s.problem;
  return {
    key: caseStepKey(def.id, k, paper), a: p.a, b: p.b, answer: p.answer, op: p.op, steps: p.steps, stepsTitle: s.title,
    display: { ...p.display!, lead: `Paso ${k + 1} de ${run.steps.length} · ${s.title}${paper ? " · con papel" : ""}` },
    ...(p.comma ? { comma: true } : {}), ...(p.tol ? { tol: p.tol } : {}),
    scaffold: <span className="case-formula">{keepTogether(s.formula)}</span>,
  };
});

/** El enunciado, los datos y el plan. */
export function CaseSheet({ run }: { run: CaseRun }) {
  return (
    <>
      <p className="case-text">{keepTogether(run.brief)}</p>
      <div className="case-facts">
        {run.facts.map((f) => (
          <div key={f.label}>
            <small>{f.label}</small>
            <b className="num">{f.value}</b>
          </div>
        ))}
      </div>
      <ol className="case-plan">
        {run.steps.map((s, k) => (
          <li key={k}><span className="num">{k + 1}</span><span><b>{s.title}</b><small>{keepTogether(s.formula)}</small></span></li>
        ))}
      </ol>
    </>
  );
}

/** Las tres conclusiones; al elegir se marca la correcta. */
export function CaseOptions({ run, picked, onPick }: { run: CaseRun; picked: number | null; onPick: (k: number) => void }) {
  return (
    <div className="case-options">
      {run.conclusion.options.map((o, k) => {
        const state = picked === null ? "" : k === run.conclusion.correct ? " right" : k === picked ? " wrong" : " dim";
        return (
          <button key={k} className={`case-option${state}`} onClick={() => onPick(k)} disabled={picked !== null}>
            <span>{o}</span>
            {picked !== null && k === run.conclusion.correct && <IconCheck />}
          </button>
        );
      })}
    </div>
  );
}

export function PaperSwitch({ on, onChange, text }: { on: boolean; onChange: (on: boolean) => void; text: string }) {
  return (
    <button className={`paper-switch${on ? " on" : ""}`} role="switch" aria-checked={on} onClick={() => onChange(!on)}>
      <span className="paper-knob" aria-hidden="true" />
      <span className="node-text">
        <b>Con papel</b>
        <span className="small muted">{text}</span>
      </span>
    </button>
  );
}

export function CasePlayer({ def, bestOf, onAnswer, onGraded, onExit }: Props) {
  const [paper, setPaper] = useState(false);
  const best = bestOf(paper);
  // el mejor de antes de este intento (al guardar, el registro ya trae el nuevo)
  const bestBefore = useRef<number | null>(null);
  const [seed, setSeed] = useState(() => Date.now());
  const run = useMemo(() => def.make(rng(seed)), [def, seed]);
  const [phase, setPhase] = useState<Phase>("brief");
  const [results, setResults] = useState<DrillResult[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const [grade, setGrade] = useState<CaseGrade | null>(null);
  const graded = useRef(false);

  const questions = useMemo(() => caseQuestions(def, run, paper), [def, run, paper]);

  const pick = (k: number) => {
    if (picked !== null) return;
    setPicked(k);
    const ok = k === run.conclusion.correct;
    if (ok) sfx.ok(1); else { sfx.bad(); haptic("bad"); }
    const steps: StepResult[] = results.map((r) => ({ ok: r.ok, ms: r.ms, answer: r.answer, typed: r.typed, skipped: r.skipped }));
    const g = gradeCase(steps, ok, def.goalMs);
    setGrade(g);
    if (!graded.current) { graded.current = true; onGraded(g, paper); }
    setTimeout(() => { setPhase("result"); if (g.passed) sfx.milestone(); }, 900);
  };

  const again = () => {
    graded.current = false;
    setSeed(Date.now());
    setResults([]);
    setPicked(null);
    setGrade(null);
    setPhase("brief");
  };

  if (phase === "steps") {
    return (
      <Drill
        questions={questions}
        mode="caso"
        fastMs={def.goalMs / run.steps.length / 2}
        onAnswer={onAnswer}
        onFinish={(rs) => { setResults(rs); setPhase("conclusion"); }}
        onExit={onExit}
      />
    );
  }

  const top = (
    <div className="drill-top">
      <button className="close" onClick={onExit} aria-label="Salir"><IconClose /></button>
      <span className="eyebrow" style={{ flex: 1, textAlign: "center" }}>Mini caso</span>
      <span className="drill-count num">{clock(def.goalMs)}</span>
    </div>
  );

  if (phase === "brief") {
    return (
      <div className="drill">
        {top}
        <div className="lesson-body case-brief">
          <div className="row" style={{ gap: 12 }}>
            <span className="case-icon num" aria-hidden="true">{def.icon}</span>
            <span style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <span className="eyebrow">{run.steps.length} pasos · meta {clock(def.goalMs)}{best ? ` · tu mejor ${clock(best)}` : ""}</span>
              <h2 className="title-xl" style={{ fontSize: 30 }}>{def.title}</h2>
            </span>
          </div>
          <CaseSheet run={run} />
          <p className="small muted">Antes de los números, la ecuación en palabras. Cada paso parte del resultado correcto del anterior y al final eliges la conclusión. Un cero de más cuenta como error.</p>
          <PaperSwitch on={paper} onChange={setPaper} text={paper ? "Escribe en la hoja y teclea solo el resultado. Récord aparte; no cuenta para Máquina." : "De cabeza. Cuenta para el peldaño Máquina."} />
        </div>
        <div className="lesson-foot">
          <button className="btn block" onClick={() => { bestBefore.current = best; setPhase("steps"); }}>Empezar · el reloj parte</button>
        </div>
      </div>
    );
  }

  const marks = results.map((r) => markOf(r, def.goalMs / run.steps.length / 2));
  const totalMs = results.reduce((t, r) => t + r.ms, 0);

  if (phase === "conclusion") {
    return (
      <div className="drill">
        {top}
        <div className="lesson-body case-concl">
          <Beads marks={marks} />
          <span className="eyebrow">{def.title} · {clock(totalMs)}</span>
          <h2 className="title-xl" style={{ fontSize: 30 }}>¿Y eso significa que…?</h2>
          <CaseOptions run={run} picked={picked} onPick={pick} />
          <p className="small muted">En una entrevista el número solo no basta: hay que decir qué significa.</p>
        </div>
      </div>
    );
  }

  // resultado
  const g = grade!;
  const prev = bestBefore.current;
  const record = g.passed && (prev === null || g.ms < prev);
  return (
    <div className="drill">
      {top}
      <div className="lesson-body case-result">
        <span className={`pill ${g.passed ? "good" : "accent"}`}>{g.passed ? (g.underGoal ? "Resuelto bajo la meta" : "Caso resuelto") : "Casi: vuelve a intentarlo"}</span>
        <div className={`result-big num${g.underGoal ? " gold" : ""}`}>{clock(g.ms)}</div>
        <p className="muted">
          Meta {clock(def.goalMs)}{paper ? " · con papel" : ""}{record && prev !== null ? ` · récord: antes ${clock(prev)}` : prev !== null ? ` · tu mejor ${clock(prev)}` : ""}
        </p>
        <div className="case-steps">
          {run.steps.map((s, k) => {
            const r = results[k];
            const ok = r?.ok;
            return (
              <div key={k} className={`case-srow${ok ? " ok" : " bad"}`}>
                <span className="case-sk num">{k + 1}</span>
                <span className="case-st"><b>{s.title}</b><small className="num">{ok ? `${clock(r.ms)}` : r?.skipped ? "No sé" : `escribiste ${r?.typed !== undefined ? fmt(r.typed) : "?"}`}</small></span>
                <span className="case-sv num">{fmt(s.problem.answer)}{unitText(s.problem.display?.unit)}</span>
              </div>
            );
          })}
          <div className={`case-srow${g.conclusionOk ? " ok" : " bad"}`}>
            <span className="case-sk">→</span>
            <span className="case-st"><b>Conclusión</b><small>{run.conclusion.options[run.conclusion.correct]}</small></span>
            <span className="case-sv">{g.conclusionOk ? "bien" : "no"}</span>
          </div>
        </div>
        {g.zeros > 0 && <span className="zeros-chip">{g.zeros === 1 ? "1 paso" : `${g.zeros} pasos`} con dígitos bien y ceros mal</span>}
        <p className="small muted">
          {g.passed
            ? paper ? "Con papel: queda en tu registro con récord aparte. De cabeza es el que cuenta para Máquina." : "Queda en tu registro: cuenta para el peldaño Máquina de las técnicas que usa."
            : `${g.stepsOk} de ${g.total} pasos bien${g.conclusionOk ? " y la conclusión correcta" : ""}. Con números nuevos cada vez, repetirlo es practicar, no memorizar.`}
        </p>
      </div>
      <div className="lesson-foot" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <button className="btn block" onClick={again}>Otra vez, con números nuevos</button>
        <button className="btn block ghost" onClick={onExit}>Listo</button>
      </div>
    </div>
  );
}
