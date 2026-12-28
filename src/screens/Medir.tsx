// Lo que ya sabes (hito Q): 12 técnicas de la ruta en 4 a 5 minutos. Hasta tres vueltas del mismo Drill, y un tablero que se va pintando.
// Cada técnica se guarda apenas se decide: salir a medias no pierde nada. La lógica está en core/medir.ts.
import { useMemo, useRef, useState } from "react";
import { LESSONS } from "../content/lessons";
import { RUTA_BY_ID } from "../content/rutas";
import { fmt } from "../core/facts";
import { GENERATORS, problemExtras, problemId } from "../core/generators";
import { currentRates } from "../core/indicadores";
import { SITTING, SITTING_MIN, medirTryKey, shouldStop, shortMinutes, sittingMinutes, toMeasure, verdictOf, type Try, type Verdict } from "../core/medir";
import { weeksLeft } from "../core/ruta";
import { rng } from "../core/session";
import type { Progress, RouteGoal } from "../core/storage";
import { Drill, type DrillQuestion, type DrillResult } from "../ui/Drill";
import { IconCheck, IconChevron, IconClose } from "../ui/icons";
import { iconFont } from "../ui/text";
import { useCountUp } from "../ui/useCountUp";

const byId = (id: string) => LESSONS.find((l) => l.id === id)!;

/** Una medición terminada: se vuelve a ella después de mirar una ficha. */
export interface MedirReport {
  ids: string[];
  verdicts: Record<string, Verdict>;
  /** se cortó por falladas seguidas */
  stopped: boolean;
  /** técnicas por aprender de la ruta, antes y después */
  before: number;
  after: number;
}

interface Props {
  progress: Progress;
  now: number;
  goal: RouteGoal;
  done?: MedirReport;
  /** cada respuesta, con todas las de la medición hasta ahí */
  onAnswer: (r: DrillResult, sofar: DrillResult[]) => void;
  onVerdict: (id: string, v: Verdict, tries: Try[]) => void;
  /** terminó: suma la sesión */
  onDone: () => void;
  onTechnique: (id: string, back: MedirReport) => void;
  /** otra medición, con las que siguen */
  onAgain: () => void;
  onExit: (measured: number, known: number) => void;
}

type Phase = "intro" | "play" | "between" | "result";

/** La UF y el dólar cambian todos los días: su valor va escrito, no se pregunta de memoria. */
const rateLead = (id: string): string | null => {
  const { uf, dolar } = currentRates();
  const u = `UF a $${fmt(Math.round(uf.value))}`, d = `dólar a $${fmt(Math.round(dolar.value))}`;
  return id === "uf" ? u : id === "dolar" ? d.replace("d", "D") : id === "ufusd" ? `${u}, ${d}` : null;
};

/** Una pregunta de una medición (aquí y en Ponte al día), con la UF o el dólar a la vista si hacen falta. */
export function measureQuestion(id: string, key: (id: string, problem: string) => string, rand: () => number, opts: { hard?: boolean } = {}): DrillQuestion {
  const p = GENERATORS[byId(id).techniqueId](rand, opts);
  const extra = problemExtras(p);
  const rate = rateLead(id);
  return {
    key: key(id, problemId(p)), a: p.a, b: p.b, op: p.op, answer: p.answer, ...extra,
    ...(rate && extra.display ? { display: { ...extra.display, lead: rate } } : {}),
  };
}

/** Un problema por técnica: en la primera vuelta el caso simple; en la segunda, el de la regla completa. */
function questionsFor(ids: string[], round: number, seed: number): DrillQuestion[] {
  const rand = rng(seed + round * 7919);
  return ids.map((id) => measureQuestion(id, medirTryKey, rand, round < 3 ? { hard: round === 2 } : {}));
}

export function Medir({ progress, now, goal, done, onAnswer, onVerdict, onDone, onTechnique, onAgain, onExit }: Props) {
  const def = RUTA_BY_ID[goal];
  const [ids] = useState(() => done?.ids ?? toMeasure(progress, def.ids, now).slice(0, SITTING));
  const [phase, setPhase] = useState<Phase>(done ? "result" : "intro");
  const [round, setRound] = useState(1);
  const [asked, setAsked] = useState(ids);
  const [verdicts, setVerdicts] = useState<Record<string, Verdict>>(done?.verdicts ?? {});
  const [stopped, setStopped] = useState(done?.stopped ?? false);
  const [seed] = useState(() => Date.now());
  const tries = useRef<Record<string, Try[]>>({});
  const decided = useRef<Record<string, Verdict>>({});
  const all = useRef<DrillResult[]>([]);
  const leftOf = () => def.ids.filter((id) => !progress.lessons[id]).length;
  const [before] = useState(() => done?.before ?? leftOf());
  const questions = useMemo(() => questionsFor(asked, round, seed), [asked, round, seed]);

  const answer = (r: DrillResult) => {
    all.current.push(r);
    onAnswer(r, all.current.slice());
    const id = r.key.split(":")[1];
    const mine = (tries.current[id] = [...(tries.current[id] ?? []), { ok: r.ok, ms: r.ms }]);
    const v = verdictOf(mine, byId(id).targetMs);
    if (!v) return;
    decided.current[id] = v;
    onVerdict(id, v, mine);
  };

  const finishRound = (results: DrillResult[]) => {
    if (round === 1 && shouldStop(results) && results.length < asked.length) setStopped(true);
    setVerdicts({ ...decided.current });
    const open = ids.filter((id) => tries.current[id] && !decided.current[id]);
    if (!open.length) { onDone(); setPhase("result"); return; }
    setAsked(open);
    setRound(round + 1);
    setPhase("between");
  };

  const leave = () => onExit(Object.keys(decided.current).length, Object.values(decided.current).filter((v) => v === "sabida").length);

  if (phase === "play") {
    return <Drill key={round} questions={questions} mode="diagnostic" fastMs={4000} onAnswer={answer} onFinish={finishRound} onExit={leave} stopWhen={round === 1 ? shouldStop : undefined} />;
  }

  if (phase === "intro") {
    return (
      <div className="drill">
        <MeasureTop title={`Ruta ${def.label}`} onExit={leave} />
        <div className="lesson-body md">
          <Board ids={ids} />
          <div className="md-head">
            <h1 className="title-xl">¿Qué ya sabes?</h1>
            <p className="muted">{ids.length} técnicas de tu ruta, en unos {sittingMinutes(ids.map(byId))} minutos. Lo que ya te sale no hace falta enseñártelo.</p>
          </div>
          <ul className="md-legend">
            <li><i className="sabida"><IconCheck /></i><span><b>Bien y a tiempo</b><small>Sale de la lista por aprender y se confirma en tus sesiones</small></span></li>
            <li><i className="corta"><Bolt /></i><span><b>Bien, pero lento</b><small>Lección corta: del truco al jefe, sin las prácticas</small></span></li>
            <li><i className="aprender" /><span><b>Todavía no</b><small>Queda en su lugar. Tocar "No sé" también es una respuesta</small></span></li>
          </ul>
          <p className="small muted">Lo que ya aprendiste no se pregunta ni cambia.</p>
        </div>
        <div className="lesson-foot"><button className="btn block" onClick={() => setPhase("play")}>Empezar</button></div>
      </div>
    );
  }

  if (phase === "between") {
    const n = asked.length;
    return (
      <div className="drill">
        <MeasureTop title={`Vuelta ${round}`} onExit={leave} />
        <div className="lesson-body md md-mid">
          <Board ids={ids} verdicts={verdicts} half={asked} />
          <div className="md-head">
            <h1 className="title-xl">{round === 2 ? (n === 1 ? "1 te salió bien" : `${n} te salieron bien`) : n === 1 ? "1 quedó en duda" : `${n} quedaron en duda`}</h1>
            <p className="muted">
              {round === 2
                ? `${stopped ? "Paramos acá: lo que sigue ya es terreno nuevo. " : ""}Una más ${n === 1 ? "de esa" : "de cada una"}, ahora con el caso completo, para saber que no fue suerte.`
                : `Bien las dos veces, con el tiempo justo. ${n === 1 ? "Una más" : "Una más de cada una"} y listo.`}
            </p>
          </div>
        </div>
        <div className="lesson-foot"><button className="btn block" onClick={() => setPhase("play")}>Seguir</button></div>
      </div>
    );
  }

  const report: MedirReport = { ids, verdicts, stopped, before, after: done?.after ?? leftOf() };
  const more = stopped ? 0 : Math.min(SITTING, toMeasure(progress, def.ids, now).length);
  return <Result report={report} progress={progress} goal={goal} fresh={!done} more={more >= SITTING_MIN ? more : 0} onTechnique={(id) => onTechnique(id, report)} onAgain={onAgain} onExit={() => onExit(0, 0)} />;
}

export const MeasureTop = ({ title, onExit }: { title: string; onExit: () => void }) => (
  <div className="drill-top md-top">
    <button className="close" onClick={onExit} aria-label="Salir"><IconClose /></button>
    <span className="eyebrow">{title}</span>
    <i />
  </div>
);

/** Rayo: lo que falta es velocidad. */
const Bolt = () => <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="M13.6 2.8 5.4 13.4c-.4.5 0 1.2.6 1.2h4.6l-1.1 6.2c-.1.7.8 1.1 1.3.5l8-10.5c.4-.5 0-1.2-.6-1.2h-4.4l1.1-6.3c.1-.7-.8-1.1-1.3-.5z" /></svg>;

/** El tablero: una ficha por técnica, que se pinta con cada vuelta. */
function Board({ ids, verdicts = {}, half = [] }: { ids: string[]; verdicts?: Record<string, Verdict>; half?: string[] }) {
  return (
    <div className="md-board" aria-hidden="true">
      {ids.map((id, k) => {
        const icon = byId(id).icon;
        const v = verdicts[id];
        return (
          <span key={id} className={`md-tile ${v ?? (half.includes(id) ? "half" : "idle")}`} style={{ animationDelay: `${k * 45}ms` }}>
            <b className="num" style={{ fontSize: iconFont(icon, 54, 25) }}>{icon}</b>
            {v === "sabida" && <i><IconCheck /></i>}
            {v === "corta" && <i><Bolt /></i>}
          </span>
        );
      })}
    </div>
  );
}

const GROUPS: { v: Verdict; title: string; line: string }[] = [
  { v: "sabida", title: "Ya las sabes", line: "Se confirman en tus sesiones, de a dos por día. Si en un repaso fallas dos problemas de la misma, vuelve a la ruta." },
  { v: "corta", title: "Con lección corta", line: "Te salen bien. El truco es para que salgan rápido." },
  { v: "aprender", title: "Por aprender", line: "Quedan en su lugar, con la lección completa." },
];

function Result({ report, progress, goal, fresh, more, onTechnique, onAgain, onExit }: {
  report: MedirReport; progress: Progress; goal: RouteGoal; fresh: boolean; more: number; onTechnique: (id: string) => void; onAgain: () => void; onExit: () => void;
}) {
  const { ids, verdicts, stopped, before, after } = report;
  const of = (v: Verdict) => ids.filter((id) => verdicts[id] === v);
  const known = of("sabida"), short = of("corta");
  const pending = ids.filter((id) => !verdicts[id]).length;
  const counted = useCountUp(known.length, 700);
  const w0 = weeksLeft(before), w1 = weeksLeft(after);
  const weeks = (n: number) => (n === 1 ? "1 semana" : `${n} semanas`);
  return (
    <div className="drill">
      <MeasureTop title={`Ruta ${RUTA_BY_ID[goal].label}`} onExit={onExit} />
      <div className={`lesson-body md md-result${fresh ? "" : " still"}`}>
        {known.length > 0 ? (
          <div className="md-score">
            <span className="result-big num">{fresh ? counted : known.length}</span>
            <h1 className="title-xl">{known.length === 1 ? "técnica que ya sabías" : "técnicas que ya sabías"}</h1>
          </div>
        ) : (
          <div className="md-head">
            <h1 className="title-xl">{short.length ? (short.length === 1 ? "1 lección más corta" : `${short.length} lecciones más cortas`) : "Terreno nuevo"}</h1>
            <p className="muted">{short.length ? "Ninguna sale todavía a tiempo, pero ya tienes la mitad del camino." : "Nada de esto te salía todavía, así que cada lección te va a servir. Tu ruta sigue igual."}</p>
          </div>
        )}

        {known.length > 0 && (
          <div className="card md-cut">
            <Folding goal={goal} progress={progress} known={known} />
            <div className="md-nums">
              <span><small>Por aprender</small><b className="num"><s>{before}</s>{after}</b></span>
              <span><small>Practicando a diario</small><b className="num">{w0 !== w1 && <s>{w0}</s>}{weeks(w1)}</b></span>
            </div>
          </div>
        )}

        {GROUPS.map(({ v, title, line }) => {
          const g = of(v);
          return g.length > 0 && (
            <section key={v} className={`md-group ${v}`}>
              <h2>{title}<span className="num">{g.length}</span></h2>
              <p className="small muted">{line}</p>
              <div className="md-rows">
                {g.map((id) => {
                  const l = byId(id);
                  return (
                    <button key={id} onClick={() => onTechnique(id)}>
                      <span className={`md-tile ${v}`}><b className="num" style={{ fontSize: iconFont(l.icon, 32, 17) }}>{l.icon}</b></span>
                      <span><b>{l.title}</b>{v === "corta" && <small>{shortMinutes(l.minutes)} min en vez de {l.minutes}</small>}</span>
                      <IconChevron />
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
        {stopped && pending > 0 && <p className="small muted">{pending === 1 ? "Quedó 1 sin medir" : `Quedaron ${pending} sin medir`}: después de varias seguidas que no salen, rinde más aprender que seguir midiendo.</p>}
      </div>
      <div className="lesson-foot mode-foot">
        <button className="btn block" onClick={onExit}>Listo</button>
        {more > 0 && <button className="btn block ghost" onClick={onAgain}>Medir {more === SITTING ? "las 12 que siguen" : `las ${more} que quedan`}</button>}
      </div>
    </div>
  );
}

/** La ruta entera: lo que ya sabías se pinta y se pliega. */
function Folding({ goal, progress, known }: { goal: RouteGoal; progress: Progress; known: string[] }) {
  return (
    <span className="md-fold" aria-hidden="true">
      {RUTA_BY_ID[goal].ids.map((id) => <i key={id} className={known.includes(id) ? "gone" : progress.lessons[id] ? "had" : ""} />)}
    </span>
  );
}
