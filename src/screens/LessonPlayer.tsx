import { useMemo, useState } from "react";
import { fmt } from "../core/facts";
import { GENERATORS, problemId } from "../core/generators";
import { median } from "../core/mastery";
import { rng } from "../core/session";
import type { Lesson, LessonStep } from "../content/lessons/types";
import { COMPARE } from "../content/learn";
import { VISUALS } from "../content/lessons/visuals";
import { Drill, type DrillMode, type DrillQuestion, type DrillResult } from "../ui/Drill";
import { IconClose } from "../ui/icons";
import { keepTogether } from "../ui/text";

interface Props {
  lesson: Lesson;
  /** ya aprobó el jefe alguna vez (no se ofrece el desafío de entrada) */
  learned?: boolean;
  /** la medición dijo "bien, pero lento": del truco al jefe, sin las prácticas */
  short?: boolean;
  /** ya la aprendió y en Ponte al día no salió: la misma versión corta, para recordarla */
  refresh?: boolean;
  onExit: () => void;
  /** aprobó el jefe: se guarda en ese momento, no al tocar Terminar */
  onPassed: (bossCorrect: number, medianMs: number) => void;
  onDone: () => void;
  /** cada respuesta, para el registro de tiempos */
  onAnswer?: (r: DrillResult) => void;
}

type Phase = "intro" | "drill" | "result" | "challenge" | "challenge-result";

/** Paso que se muestra: los 6 de la lección más "Compara rutas" antes del jefe. */
type Shown = LessonStep | { type: "compare"; title: string; body: string };

/** Desafío de entrada: 3 problemas sin ayuda; si salen bien y bajo 2× la meta, salta a la práctica libre. */
const CHALLENGE = 3;

export function LessonPlayer({ lesson, learned = false, short: startShort = false, refresh = false, onExit, onPassed, onDone, onAnswer }: Props) {
  const [idx, setIdx] = useState(0);
  const [phase, setPhase] = useState<Phase>("intro");
  const [short, setShort] = useState(startShort || refresh);
  const [refreshing] = useState(refresh); // al aprobar el jefe deja de estar pendiente, pero esta lección sigue igual
  const [run, setRun] = useState(0);
  const [last, setLast] = useState<DrillResult[]>([]);
  const compare = COMPARE[lesson.id];
  const steps = useMemo<Shown[]>(() => {
    const bossAt = lesson.steps.findIndex((x) => x.type === "boss");
    if (!compare || bossAt < 0) return lesson.steps;
    return [...lesson.steps.slice(0, bossAt), { type: "compare", title: "Compara rutas", body: "El mismo problema por dos caminos. Elegir la ruta corta es la mitad de la técnica." }, ...lesson.steps.slice(bossAt)];
  }, [lesson, compare]);
  const step = steps[idx];
  const practiceAt = steps.findIndex((x) => x.type === "practice");
  const gen = GENERATORS[lesson.techniqueId];
  const count = phase === "challenge" || phase === "challenge-result" ? CHALLENGE : "count" in step ? step.count : 0;

  const questions = useMemo<DrillQuestion[]>(() => {
    if (!count || !gen) return [];
    const rand = rng(Date.now() + run * 7919);
    const seen = new Set<string>();
    const out: DrillQuestion[] = [];
    const guided = step.type === "guided" && phase !== "challenge";
    for (let k = 0; out.length < count && k < 200; k++) {
      const hard = guided && step.type === "guided" ? step.hard?.[out.length] : undefined;
      const p = gen(rand, hard === undefined ? {} : { hard });
      const id = problemId(p);
      if (seen.has(id)) continue;
      seen.add(id);
      out.push({
        key: `l:${lesson.id}:${id}`,
        a: p.a,
        b: p.b,
        op: p.op,
        answer: p.answer,
        ...(p.display ? { display: p.display } : {}),
        ...(p.comma ? { comma: true } : {}),
        ...(p.tol ? { tol: p.tol } : {}),
        ...(p.approx !== undefined && p.approx !== p.answer ? { approx: p.approx } : {}),
        ...(p.keys ? { keys: p.keys } : {}),
        steps: p.steps,
        stepsTitle: "El camino",
        scaffold: guided
          ? <>{p.hint.map((h, j) => (typeof h === "string" ? <span key={j}>{h}</span> : <b key={j}>{h.hl}</b>))}</>
          : undefined,
        // pizarra: en la guiada los parciales quedan a la vista; en la libre se borran; en el jefe, solo el total
        ...(p.parts && phase !== "challenge" && (step.type === "guided" || step.type === "practice")
          ? { pizarra: { level: step.type === "guided" ? 1 : 2, parts: p.parts } as const } : {}),
        // guiada desvanecida: la segunda mitad esconde la ayuda tras "Ver pista"
        ...(guided && out.length >= Math.ceil(count / 2) ? { scaffoldHidden: true } : {}),
      });
    }
    return out;
  }, [step, gen, lesson.id, run, count, phase]);

  // versión corta: la guiada y la libre no se muestran (siguen ahí para "Practicar más")
  const shown = steps.map((_, k) => k).filter((k) => !short || (steps[k].type !== "guided" && steps[k].type !== "practice"));
  const total = shown.length;
  const at = shown.indexOf(idx);
  const goNext = () => {
    if (at + 1 < total) { setIdx(shown[at + 1]); setPhase("intro"); }
  };

  const isDrill = (s: Shown) => s.type === "guided" || s.type === "practice" || s.type === "boss";

  if (phase === "challenge") {
    return (
      <Drill
        key={`ch-${run}`}
        questions={questions}
        mode="diagnostic"
        fastMs={lesson.targetMs / 2}
        onAnswer={onAnswer}
        onExit={() => setPhase("intro")}
        onFinish={(rs) => { setLast(rs); setPhase("challenge-result"); }}
      />
    );
  }

  if (phase === "challenge-result") {
    const correct = last.filter((r) => r.ok).length;
    const med = median(last.map((r) => r.ms));
    const passed = correct === CHALLENGE && med <= 2 * lesson.targetMs;
    return (
      <div className="drill">
        <div className="lesson-body" style={{ justifyContent: "center", textAlign: "center", alignItems: "center" }}>
          <span className={`pill ${passed ? "good" : "accent"}`}>{passed ? "Ya la traías" : "Mejor desde el truco"}</span>
          <div className="result-big num">{correct}/{CHALLENGE}</div>
          <p className="muted">
            {passed
              ? `Mediana ${(med / 1000).toFixed(1).replace(".", ",")} s. Saltas a la práctica libre, después comparas rutas y vas al jefe.`
              : correct === CHALLENGE
                ? "Bien, pero todavía lento: el truco y la guiada son los que la hacen rápida."
                : "Cero culpa: ahora sabes qué viene a enseñarte esta lección."}
          </p>
        </div>
        <div className="lesson-foot">
          <button className="btn block" onClick={() => { setRun(run + 1); setIdx(passed ? practiceAt : 0); setPhase("intro"); }}>
            {passed ? "A la práctica libre" : "Empezar la lección"}
          </button>
        </div>
      </div>
    );
  }

  if (phase === "drill" && isDrill(step)) {
    const mode: DrillMode = step.type;
    return (
      <Drill
        key={`${idx}-${run}`}
        questions={questions}
        mode={mode}
        fastMs={lesson.targetMs / 2}
        onAnswer={onAnswer}
        onExit={() => setPhase("intro")}
        onFinish={(rs) => {
          setLast(rs);
          if (step.type !== "boss") return goNext();
          const good = rs.filter((r) => r.ok);
          if (good.length >= step.pass) onPassed(good.length, median(good.map((r) => r.ms)));
          setPhase("result");
        }}
      />
    );
  }

  if (phase === "result" && step.type === "boss") {
    const correct = last.filter((r) => r.ok).length;
    const med = median(last.filter((r) => r.ok).map((r) => r.ms));
    const passed = correct >= step.pass;
    return (
      <div className="drill">
        <div className="lesson-body" style={{ justifyContent: "center", textAlign: "center", alignItems: "center" }}>
          <span className={`pill ${passed ? "good" : "accent"}`}>{passed ? (refreshing ? "De vuelta" : "Técnica dominada") : "Casi"}</span>
          <div className="result-big num">{correct}/{step.count}</div>
          <p className="muted">
            {passed
              ? `Mediana ${Number.isFinite(med) ? (med / 1000).toFixed(1).replace(".", ",") : "–"} s. ${refreshing ? "Mañana vuelve en tu sesión para afirmarla." : "Desde mañana aparecerá en tus sesiones para que no se olvide."}`
              : `Necesitas ${step.pass} correctos. Repite el jefe cuando quieras: los problemas cambian cada vez.`}
          </p>
        </div>
        <div className="lesson-foot" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {passed ? (
            <button className="btn block" onClick={onDone}>Terminar</button>
          ) : (
            <>
              <button className="btn block" onClick={() => { setRun(run + 1); setPhase("drill"); }}>Repetir el jefe</button>
              <button className="btn block ghost" onClick={() => { setShort(false); setIdx(practiceAt); setRun(run + 1); setPhase("intro"); }}>Practicar más</button>
            </>
          )}
        </div>
      </div>
    );
  }

  const Visual = "visual" in step ? VISUALS[step.visual] : undefined;
  const cta =
    step.type === "hook" ? "Ver por qué funciona" :
    step.type === "why" ? "Entendido" :
    step.type === "rule" ? (!short ? "Probar con ayuda" : compare ? "Comparar rutas" : "Al jefe") :
    step.type === "compare" ? "Al jefe" :
    "Empezar";
  const lines = (r: string[]) => r.filter((x) => !x.startsWith("= "));

  return (
    <div className="drill">
      <div className="drill-top">
        <button className="close" onClick={onExit} aria-label="Salir"><IconClose /></button>
        <div className="dots"><i style={{ width: `${(at / total) * 100}%` }} /></div>
        <span className="drill-count">{at + 1}/{total}</span>
      </div>
      <div className="lesson-body" key={idx}>
        <span className="eyebrow">{lesson.title}</span>
        {short && idx === 0 && <p className="md-short small"><span className="pill accent">{refreshing ? "Para refrescar" : "Versión corta"}</span>{refreshing ? "Ya la aprendiste. Un vistazo al truco y vas al jefe." : "Ya te sale bien. Falta velocidad: vas del truco al jefe."}</p>}
        <h2 className="title-xl">{step.title}</h2>
        {Visual && <div className="visual"><Visual /></div>}
        {!(step.type === "compare" && compare?.stack) && <p className="muted" style={{ fontSize: 17 }}>{keepTogether(step.body)}</p>}
        {step.type === "compare" && compare && (
          <div className="compare">
            <div className={`compare-prompt num${compare.prompt.length > 14 ? " long" : ""}`}>{compare.prompt}</div>
            <div className={`compare-cols${compare.stack ? " stack" : ""}`}>
              {[{ r: compare.fast, cls: "fast", tag: "Nueva" }, { r: compare.slow, cls: "slow", tag: "La que sabías" }].map(({ r, cls, tag }) => (
                <div key={cls} className={`route-col ${cls}`}>
                  <span className="route-tag">{tag}</span>
                  <b>{r.title}</b>
                  <ol>
                    {lines(r.steps).map((x, k) => <li key={k} className="num" style={{ animationDelay: `${(cls === "fast" ? 0 : 500) + k * 140}ms` }}>{keepTogether(x)}</li>)}
                  </ol>
                  {cls === "fast" && compare.approx !== undefined
                    ? <span className="route-end num">≈ {fmt(compare.approx)} <small>exacto {fmt(compare.answer)}</small></span>
                    : <span className="route-end num">{r.steps[r.steps.length - 1]}</span>}
                </div>
              ))}
            </div>
            <p className="compare-verdict">{compare.verdict}</p>
          </div>
        )}
        {step.type === "guided" && <p className="small muted">La mitad de los problemas trae la pista a la vista; en la otra mitad, tócala solo si la necesitas.</p>}
        {step.type === "practice" && <p className="small muted">Sin reloj a la vista: primero que salga bien. El tiempo se mide en el jefe.</p>}
        {step.type === "boss" && <p className="small muted">Meta: {step.pass} de {step.count}. El reloj corre, pero no hay límite.</p>}
      </div>
      <div className="lesson-foot" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <button className="btn block" onClick={() => (isDrill(step) ? setPhase("drill") : goNext())}>{cta}</button>
        {idx === 0 && short && <button className="btn block line" onClick={() => setShort(false)}>Prefiero la lección completa</button>}
        {idx === 0 && !learned && !short && (
          <button className="btn block line" onClick={() => { setRun(run + 1); setPhase("challenge"); }}>¿Ya la sabes? Desafío de {CHALLENGE}</button>
        )}
      </div>
    </div>
  );
}
