// Ponte al día (hito V): dos vueltas sobre lo ya aprendido. Las técnicas parten apagadas y se encienden las que siguen firmes.
// Cada una se guarda apenas se decide: salir a medias no pierde nada. La lógica está en core/aldia.ts.
import { useMemo, useRef, useState } from "react";
import { LESSONS } from "../content/lessons";
import { catchUp, dimOf, recallMinutes, recallOf, recallTryKey, toRecall, toRefresh, RECALL_MIN, type Recall, type RecallTry } from "../core/aldia";
import { skillKey } from "../core/daily";
import { SITTING, shortMinutes } from "../core/medir";
import { rng } from "../core/session";
import { dayKey, type Progress } from "../core/storage";
import { Drill, type DrillQuestion, type DrillResult } from "../ui/Drill";
import { IconCheck, IconChevron, IconGrid, IconMeasure, IconRefresh } from "../ui/icons";
import { iconFont } from "../ui/text";
import { useCountUp } from "../ui/useCountUp";
import { MeasureTop, measureQuestion } from "./Medir";

const byId = (id: string) => LESSONS.find((l) => l.id === id)!;

/** Una medición terminada: se vuelve a ella después de mirar una ficha o de refrescar una técnica. */
export interface AlDiaReport {
  ids: string[];
  verdicts: Record<string, Recall>;
}

interface Props {
  progress: Progress;
  now: number;
  done?: AlDiaReport;
  /** cada respuesta, con todas las de la medición hasta ahí */
  onAnswer: (r: DrillResult, sofar: DrillResult[]) => void;
  onVerdict: (id: string, v: Recall, tries: RecallTry[]) => void;
  /** terminó: suma la sesión */
  onDone: () => void;
  onTechnique: (id: string, back: AlDiaReport) => void;
  onRefresh: (id: string, back: AlDiaReport) => void;
  /** otra medición, con las que quedan */
  onAgain: () => void;
  onExit: (measured: number, firm: number) => void;
}

type Phase = "intro" | "play" | "between" | "result";

export function AlDia({ progress, now, done, onAnswer, onVerdict, onDone, onTechnique, onRefresh, onAgain, onExit }: Props) {
  const [ids] = useState(() => done?.ids ?? toRecall(progress, LESSONS, now).slice(0, SITTING));
  const [dims] = useState(() => Object.fromEntries(ids.map((id) => [id, dimOf(progress.items[skillKey(id)], now)])));
  const [phase, setPhase] = useState<Phase>(done ? "result" : "intro");
  const [round, setRound] = useState(1);
  const [asked, setAsked] = useState(ids);
  const [verdicts, setVerdicts] = useState<Record<string, Recall>>(done?.verdicts ?? {});
  const [seed] = useState(() => Date.now());
  const tries = useRef<Record<string, RecallTry[]>>({});
  const decided = useRef<Record<string, Recall>>({});
  const all = useRef<DrillResult[]>([]);
  // primera vuelta: el caso simple; segunda: el de la regla completa a las que salieron, otra vez el simple a las que no
  const questions = useMemo<DrillQuestion[]>(() => {
    const rand = rng(seed + round * 7919);
    return asked.map((id) => measureQuestion(id, recallTryKey, rand, { hard: round === 2 && !!tries.current[id]?.[0]?.ok }));
  }, [asked, round, seed]);

  const answer = (r: DrillResult) => {
    all.current.push(r);
    onAnswer(r, all.current.slice());
    const id = r.key.split(":")[1];
    const mine = (tries.current[id] = [...(tries.current[id] ?? []), { ok: r.ok, ms: r.ms, skipped: r.skipped }]);
    const v = recallOf(mine, byId(id).targetMs);
    if (!v) return;
    decided.current[id] = v;
    onVerdict(id, v, mine);
  };

  const finishRound = () => {
    setVerdicts({ ...decided.current });
    const open = ids.filter((id) => !decided.current[id]);
    if (!open.length) { onDone(); setPhase("result"); return; }
    setAsked(open);
    setRound(2);
    setPhase("between");
  };

  const leave = () => onExit(Object.keys(decided.current).length, Object.values(decided.current).filter((v) => v === "firme").length);

  if (phase === "play") {
    return <Drill key={round} questions={questions} mode="diagnostic" fastMs={4000} onAnswer={answer} onFinish={finishRound} onExit={leave} />;
  }

  if (phase === "intro") {
    return (
      <div className="drill">
        <MeasureTop title="Ponte al día" onExit={leave} />
        <div className="lesson-body md">
          <Lights ids={ids} dims={dims} />
          <div className="md-head">
            <h1 className="title-xl">¿Qué sigue firme?</h1>
            <p className="muted">{ids.length} técnicas que ya aprendiste, dos preguntas de cada una. Unos {recallMinutes(ids.map(byId))} minutos.</p>
          </div>
          <ul className="md-legend">
            <li><i className="sabida"><IconCheck /></i><span><b>Sigue firme</b><small>Bien las dos y a tiempo: su repaso queda hecho</small></span></li>
            <li><i className="corta"><IconRefresh /></i><span><b>Algo oxidada</b><small>Un desliz, o bien pero lenta: vuelve a tus sesiones</small></span></li>
            <li><i className="aprender" /><span><b>Se te fue</b><small>La refrescas con una lección corta, sin partir de cero</small></span></li>
          </ul>
          <p className="small muted">No se borra nada de tu avance. Tocar "No sé" también es una respuesta.</p>
        </div>
        <div className="lesson-foot"><button className="btn block" onClick={() => setPhase("play")}>Empezar</button></div>
      </div>
    );
  }

  if (phase === "between") {
    const good = asked.filter((id) => tries.current[id]?.[0]?.ok);
    return (
      <div className="drill">
        <MeasureTop title="Vuelta 2 de 2" onExit={leave} />
        <div className="lesson-body md md-mid">
          <Lights ids={ids} dims={dims} verdicts={verdicts} half={good} />
          <div className="md-head">
            <h1 className="title-xl">{good.length === 0 ? "Una más de cada una" : good.length === 1 ? "1 salió a la primera" : `${good.length} salieron a la primera`}</h1>
            <p className="muted">{asked.length === 1 ? "Otra pregunta de la que queda" : `Otra pregunta de ${asked.length === ids.length ? "cada una" : `las ${asked.length} que quedan`}`}, para distinguir un desliz de un olvido.</p>
          </div>
        </div>
        <div className="lesson-foot"><button className="btn block" onClick={() => setPhase("play")}>Seguir</button></div>
      </div>
    );
  }

  const report: AlDiaReport = { ids, verdicts };
  return (
    <Result report={report} progress={progress} now={now} dims={dims} fresh={!done}
      onTechnique={(id) => onTechnique(id, report)} onRefresh={(id) => onRefresh(id, report)} onAgain={onAgain} onExit={() => onExit(0, 0)} />
  );
}

/** El tablero: cada técnica parte tan apagada como el tiempo que lleva sin salir, y se enciende si sigue firme. */
function Lights({ ids, dims, verdicts = {}, half = [] }: { ids: string[]; dims: Record<string, number>; verdicts?: Record<string, Recall>; half?: string[] }) {
  return (
    <div className="md-board" aria-hidden="true">
      {ids.map((id, k) => {
        const icon = byId(id).icon;
        const v = verdicts[id];
        const idle = !v && !half.includes(id);
        return (
          <span key={id} className={`md-tile al-${v ?? (idle ? "idle" : "half")}`} style={{ animationDelay: `${k * 45}ms` }}>
            <b className="num" style={{ fontSize: iconFont(icon, 54, 25), opacity: idle ? 1 - 0.58 * dims[id] : undefined }}>{icon}</b>
            {v === "firme" && <i><IconCheck /></i>}
            {v === "oxidada" && <i><IconRefresh /></i>}
          </span>
        );
      })}
    </div>
  );
}

const DAYS_SHOWN = 6;

/** Los próximos días, con lo que vuelve en cada uno. */
function Week({ ids, progress, now }: { ids: string[]; progress: Progress; now: number }) {
  const d0 = new Date(now);
  const days = Array.from({ length: DAYS_SHOWN }, (_, k) => new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() + k + 1));
  const on = (d: Date) => ids.filter((id) => dayKey(progress.items[skillKey(id)]?.due ?? 0) === dayKey(d.getTime()));
  return (
    <div className="al-week">
      {days.map((d, k) => (
        <div key={k}>
          <small>{d.toLocaleDateString("es-CL", { weekday: "short" }).replace(".", "").slice(0, 3)}<b className="num">{d.getDate()}</b></small>
          {on(d).map((id) => (
            <span key={id} className="al-chip" style={{ animationDelay: `${500 + k * 90}ms` }}>
              <b className="num" style={{ fontSize: iconFont(byId(id).icon, 32, 16) }}>{byId(id).icon}</b>
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

const GROUPS: { v: Recall; tile: string; title: string; line: string }[] = [
  { v: "olvidada", tile: "aprender", title: "Para refrescar", line: "Una lección corta de cada una: el truco, por qué funciona y el jefe." },
  { v: "oxidada", tile: "corta", title: "Algo oxidadas", line: "No hay que hacer nada: vuelven solas en tus sesiones." },
  { v: "firme", tile: "sabida", title: "Siguen firmes", line: "Las que tenían repaso atrasado ya lo cumplieron." },
];

function Result({ report, progress, now, dims, fresh, onTechnique, onRefresh, onAgain, onExit }: {
  report: AlDiaReport; progress: Progress; now: number; dims: Record<string, number>; fresh: boolean;
  onTechnique: (id: string) => void; onRefresh: (id: string) => void; onAgain: () => void; onExit: () => void;
}) {
  const { ids, verdicts } = report;
  const of = (v: Recall) => ids.filter((id) => verdicts[id] === v);
  const firm = of("firme");
  const back = ids.filter((id) => verdicts[id] !== "firme");
  const pending = toRefresh(progress);
  const next = of("olvidada").find((id) => pending.includes(id));
  const left = toRecall(progress, LESSONS, now).length;
  const more = left >= RECALL_MIN ? Math.min(SITTING, left) : 0;
  const counted = useCountUp(firm.length, 700);
  return (
    <div className="drill">
      <MeasureTop title="Ponte al día" onExit={onExit} />
      <div className={`lesson-body md md-result${fresh ? "" : " still"}`}>
        {firm.length > 0 ? (
          <div className="md-score">
            <span className="result-big num">{fresh ? counted : firm.length}</span>
            <h1 className="title-xl">{firm.length === ids.length ? (ids.length === 1 ? "sigue firme" : "siguen firmes, todas") : `de ${ids.length} ${firm.length === 1 ? "sigue firme" : "siguen firmes"}`}</h1>
          </div>
        ) : (
          <div className="md-head">
            <h1 className="title-xl">Vuelven de a poco</h1>
            <p className="muted">Lo que se aprendió una vez se recupera más rápido. Ya quedó repartido en tus próximos días.</p>
          </div>
        )}
        <Lights ids={ids} dims={dims} verdicts={verdicts} />

        {back.length > 0 && (
          <div className="card al-when">
            <span className="eyebrow">Cuándo vuelven a tus sesiones</span>
            <Week ids={back} progress={progress} now={now} />
          </div>
        )}

        {GROUPS.map(({ v, tile, title, line }) => {
          const g = of(v);
          return g.length > 0 && (
            <section key={v} className={`md-group ${tile}`}>
              <h2>{title}<span className="num">{g.length}</span></h2>
              <p className="small muted">{line}</p>
              <div className="md-rows">
                {g.map((id) => {
                  const l = byId(id);
                  const ready = v === "olvidada" && !pending.includes(id);
                  return (
                    <button key={id} onClick={() => onTechnique(id)}>
                      <span className={`md-tile ${ready ? "sabida" : tile}`}><b className="num" style={{ fontSize: iconFont(l.icon, 32, 17) }}>{l.icon}</b></span>
                      <span><b>{l.title}</b>{v === "olvidada" && <small>{ready ? "Refrescada" : `Lección corta, ${shortMinutes(l.minutes)} min`}</small>}</span>
                      {ready ? <span className="al-ready"><IconCheck /></span> : <IconChevron />}
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
        {next && more > 0 && <button className="link small al-more" onClick={onAgain}>Medir {more === 1 ? "la que queda" : `otras ${more}`}</button>}
      </div>
      <div className="lesson-foot mode-foot">
        {next ? (
          <>
            <button className="btn block" onClick={() => onRefresh(next)}>Refrescar {of("olvidada").length > 1 ? "una ahora" : "ahora"} · {shortMinutes(byId(next).minutes)} min</button>
            <button className="btn block ghost" onClick={onExit}>Dejarlo para después</button>
          </>
        ) : (
          <>
            <button className="btn block" onClick={onExit}>Listo</button>
            {more > 0 && <button className="btn block ghost" onClick={onAgain}>Medir otras {more}</button>}
          </>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- entradas

/** Hoy, después de una pausa: qué conviene volver a medir. Sale sola y se va sola. */
export function CatchUpCard({ progress, now, onTables, onSkills }: { progress: Progress; now: number; onTables: () => void; onSkills: () => void }) {
  const c = catchUp(progress, LESSONS, now);
  if (!c) return null;
  return (
    <div className="card al-card">
      <h2 className="card-title">¿Qué sigue firme?</h2>
      <p className="small muted">Hay cosas que llevan días sin salir. Mídelas y sabrás qué recuerdas: eso no se repasa de nuevo, y lo demás vuelve de a poco.</p>
      {c.skills.length > 0 && (
        <span className="al-strip" aria-hidden="true">
          {c.skills.slice(0, 6).map((id) => {
            const icon = byId(id).icon;
            return <b key={id} className="num" style={{ fontSize: iconFont(icon, 34, 18), opacity: 1 - 0.58 * dimOf(progress.items[skillKey(id)], now) }}>{icon}</b>;
          })}
        </span>
      )}
      {c.tables > 0 && (
        <button className="md-entry" onClick={onTables}>
          <span className="md-ico"><IconGrid /></span>
          <span><b>Tablas del 2 al 9</b><small>36 preguntas, unos{"\u00a0"}3{"\u00a0"}min</small></span>
          <IconChevron />
        </button>
      )}
      {c.skills.length > 0 && (
        <button className="md-entry" onClick={onSkills}>
          <span className="md-ico"><IconMeasure /></span>
          <span><b>Técnicas aprendidas</b><small>{c.skills.length} técnicas, unos{"\u00a0"}{recallMinutes(c.skills.map(byId))}{"\u00a0"}min</small></span>
          <IconChevron />
        </button>
      )}
    </div>
  );
}

/** Hoy: las que se olvidaron y esperan su lección corta. */
export function RefreshCard({ progress, main, onLesson }: { progress: Progress; main: boolean; onLesson: (id: string) => void }) {
  const ids = toRefresh(progress);
  if (!ids.length) return null;
  const l = byId(ids[0]);
  return (
    <div className={`card rt-card${main ? " hero" : ""}`}>
      <div className="row between">
        <span className="eyebrow">Para refrescar</span>
        {ids.length > 1 && <span className="small muted">quedan {ids.length}</span>}
      </div>
      <button className="rt-row" onClick={() => onLesson(l.id)}>
        <span className="md-tile aprender al-mini"><b className="num" style={{ fontSize: iconFont(l.icon, 36, 19) }}>{l.icon}</b></span>
        <span className="lc-text">
          <b>{l.title}</b>
          <span className="small muted">Ya la aprendiste: lección corta, {shortMinutes(l.minutes)}{"\u00a0"}min</span>
        </span>
        {!main && <IconChevron />}
      </button>
      {main && <button className="btn block" onClick={() => onLesson(l.id)}>Refrescar</button>}
    </div>
  );
}

/** Aprender: volver a medir cuando quieras, sin esperar una pausa. */
export function RecallEntry({ progress, now, onTap }: { progress: Progress; now: number; onTap: () => void }) {
  const ids = toRecall(progress, LESSONS, now).slice(0, SITTING);
  if (ids.length < RECALL_MIN) return null;
  return (
    <button className="md-entry al-entry" onClick={onTap}>
      <span className="md-ico"><IconMeasure /></span>
      <span><b>¿Qué sigue firme?</b><small>Vuelve a medir {ids.length} que ya aprendiste, unos{"\u00a0"}{recallMinutes(ids.map(byId))}{"\u00a0"}min</small></span>
      <IconChevron />
    </button>
  );
}
