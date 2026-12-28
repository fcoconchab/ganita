import { useState } from "react";
import { LESSONS } from "../content/lessons";
import type { Lesson } from "../content/lessons/types";
import { OPENINGS, OPENING_KIND, RUTAS, RUTA_BY_ID, routeIds } from "../content/rutas";
import { CASE_BY_ID, casePassed } from "../core/casos";
import { FIX_AT_ONCE, FIX_DAYS, lessonLadder, lessonPacing } from "../core/ladder";
import { SITTING, SITTING_MIN, isShort, measuredOf, shortMinutes, sittingMinutes, toMeasure, unconfirmed } from "../core/medir";
import { nextOpening, openingsAt, routeOrder, weeksLeft, type Opening } from "../core/ruta";
import type { Progress, RouteGoal } from "../core/storage";
import { IconBack, IconCheck, IconChevron, IconMeasure } from "../ui/icons";
import { Ring, STEP_COLOR } from "../ui/Ring";
import { Node } from "./Learn";

const byId = (id: string) => LESSONS.find((l) => l.id === id)!;

/** "Porcentajes, División y Magnitudes" */
const names = (ids: string[]) => {
  const t = ids.map((id) => byId(id).title);
  return t.length < 2 ? t.join("") : `${t.slice(0, -1).join(", ")} y ${t[t.length - 1]}`;
};

/** La ruta entera de un vistazo: un tramo por técnica, del color de su peldaño. */
function Trail({ goal, progress, now }: { goal: RouteGoal; progress: Progress; now: number }) {
  return (
    <span className="rt-trail" aria-hidden="true">
      {RUTA_BY_ID[goal].ids.map((id) => {
        const { level } = lessonLadder(progress, byId(id), now);
        return <i key={id} style={level > 0 ? { background: STEP_COLOR[level - 1] } : undefined} />;
      })}
    </span>
  );
}

/** Lo que ya sabes: medir las técnicas que siguen. null si queda muy poco por medir. */
function measureLine(progress: Progress, goal: RouteGoal, now: number): { again: boolean; line: string } | null {
  const next = toMeasure(progress, RUTA_BY_ID[goal].ids, now).slice(0, SITTING);
  if (next.length < SITTING_MIN) return null;
  const seen = measuredOf(progress.log);
  return { again: RUTA_BY_ID[goal].ids.some((id) => seen[id]), line: `Mide las ${next.length} que siguen y sáltate lo que ya sale, unos\u00a0${sittingMinutes(next.map(byId))}\u00a0min` };
}

function MeasureRow({ line, onTap }: { line: string; onTap: () => void }) {
  return (
    <button className="md-entry" onClick={onTap}>
      <span className="md-ico"><IconMeasure /></span>
      <span><b>¿Ya sabes algo de esto?</b><small>{line}</small></span>
      <IconChevron />
    </button>
  );
}

/** La meta elegida queda a la vista aunque la fila se deslice de lado. */
const show = (el: HTMLElement | null) => el?.scrollIntoView({ inline: "center", block: "nearest" });

interface CardProps {
  progress: Progress;
  now: number;
  /** la sesión ya está hecha: el botón fuerte de Hoy pasa a esta tarjeta */
  main: boolean;
  onLesson: (id: string) => void;
  onTechnique: (id: string) => void;
  onRuta: (goal: RouteGoal) => void;
  onMeasure: (goal: RouteGoal) => void;
}

/** Hoy: sin meta, la pregunta; con meta, dónde vas, lo que se está fijando y lo que sigue. */
export function RutaCard({ progress, now, main, onLesson, onTechnique, onRuta, onMeasure }: CardProps) {
  const goal = progress.settings.goal;
  if (!goal) {
    return (
      <div className={`card rt-ask${main ? " hero" : ""}`}>
        <h2 className="card-title">¿Para qué entrenas?</h2>
        <p className="small muted">De eso depende qué técnicas te llegan primero. Puedes cambiarlo cuando quieras.</p>
        <div className="rt-goals">
          {RUTAS.filter((r) => r.id !== "todo").map((r) => (
            <button key={r.id} onClick={() => onRuta(r.id)}>
              <span className="rt-ico num" aria-hidden="true">{r.icon}</span>
              <b>{r.label}</b>
              <small>{r.line}</small>
            </button>
          ))}
        </div>
        <button className="link small rt-all" onClick={() => onRuta("todo")}>Todo, en el orden de siempre</button>
      </div>
    );
  }

  const def = RUTA_BY_ID[goal];
  const learned = (id: string) => !!progress.lessons[id];
  const done = def.ids.filter(learned).length;
  const { next, fixing, ready } = lessonPacing(progress, LESSONS, now, routeIds(goal));
  const open = nextOpening(def.ids, OPENINGS, learned);
  const outside = !!next && !def.ids.includes(next.id);
  const strong = main && ready && !!next;
  const checking = unconfirmed(progress).length;
  const measure = measureLine(progress, goal, now);
  const short = !!next && isShort(progress, next.id);

  return (
    <div className={`card rt-card${strong ? " hero" : ""}`}>
      <button className="rt-head" onClick={() => onRuta(goal)}>
        <span className="row between">
          <span className="eyebrow">{goal === "todo" ? "Tu ruta: todas" : `Tu ruta: ${def.label}`}</span>
          <span className="rt-count num">{done} de {def.ids.length}<IconChevron /></span>
        </span>
        <Trail goal={goal} progress={progress} now={now} />
      </button>

      {fixing.slice(0, FIX_AT_ONCE).map((l) => {
        const s = lessonLadder(progress, l, now);
        return (
          <button key={l.id} className="rt-row" onClick={() => onTechnique(l.id)}>
            <Ring level={s.level} icon={l.icon} size={48} />
            <span className="lc-text">
              <b>{l.title}</b>
              <span className="rung-days small muted">
                {Array.from({ length: FIX_DAYS }, (_, d) => <i key={d} className={d < s.okDays ? "on" : ""} />)}
                Fijando, {s.okDays} de {FIX_DAYS} días
              </span>
            </span>
            <IconChevron />
          </button>
        );
      })}
      {fixing.length > FIX_AT_ONCE && <p className="small muted">Y {fixing.length - FIX_AT_ONCE} más fijándose en tus sesiones.</p>}
      {checking > 0 && <p className="md-checking small"><IconCheck />{checking === 1 ? "1 técnica que ya sabías se confirma" : `${checking} técnicas que ya sabías se confirman`} en tus sesiones.</p>}

      {next ? (
        <div className="rt-next">
          <button className="rt-row" onClick={() => onLesson(next.id)}>
            <Ring level={0} icon={next.icon} size={48} current={ready} />
            <span className="lc-text">
              <span className="small rt-tag">{outside ? "Ruta completa, sigue" : "Sigue"}, {short ? `lección corta, ${shortMinutes(next.minutes)} min` : `${next.minutes} min`}</span>
              <b>{next.title}</b>
              <span className="small muted">{next.subtitle}</span>
            </span>
            {!strong && ready && <IconChevron />}
          </button>
          {strong && <button className="btn block" onClick={() => onLesson(next.id)}>Aprender</button>}
          {!ready && (
            <p className="small muted">
              Te toca cuando {fixing.length > FIX_AT_ONCE ? "queden menos de dos fijándose" : "una de las dos quede fijada"}; tus sesiones se encargan.{" "}
              <button className="link" onClick={() => onLesson(next.id)}>Empezar igual</button>
            </p>
          )}
        </div>
      ) : (
        <p className="small muted">Las {LESSONS.length} técnicas están aprendidas. Ahora suben de peldaño en tus sesiones.</p>
      )}

      {open && (
        <p className="rt-hint small">
          <span className="rt-mark num" aria-hidden="true">{open.opening.icon}</span>
          <span>Para <b>{open.opening.title}</b> {open.missing.length === 1 ? "te falta" : "te faltan"} {open.missing.length > 3 ? `${open.missing.length} técnicas` : names(open.missing)}.</span>
        </p>
      )}
      {measure && !measure.again && <MeasureRow line={measure.line} onTap={() => onMeasure(goal)} />}
    </div>
  );
}

interface Props {
  progress: Progress;
  now: number;
  /** la ruta que se está mirando */
  goal: RouteGoal;
  onLook: (goal: RouteGoal) => void;
  onChoose: (goal: RouteGoal) => void;
  onTechnique: (id: string) => void;
  onOpening: (o: Opening) => void;
  onMeasure: (goal: RouteGoal) => void;
  onBack: () => void;
}

export function Ruta({ progress, now, goal, onLook, onChoose, onTechnique, onOpening, onMeasure, onBack }: Props) {
  const def = RUTA_BY_ID[goal];
  const mine = progress.settings.goal === goal;
  const learned = (id: string) => !!progress.lessons[id];
  const left = def.ids.filter((id) => !learned(id)).length;
  const next = lessonPacing(progress, LESSONS, now, def.ids).next;
  const marks = openingsAt(def.ids, OPENINGS);
  const rest = LESSONS.length - def.ids.length;
  const [more, setMore] = useState(false);
  const measure = measureLine(progress, goal, now);

  const node = (l: Lesson) => <Node key={l.id} l={l} p={progress} now={now} current={next?.id === l.id} onTap={() => onTechnique(l.id)} />;

  return (
    <div className="screen rt-screen">
      <header className="rt-top">
        <button className="close" onClick={onBack} aria-label="Volver"><IconBack /></button>
        <h1 className="title-xl">{mine ? "Tu ruta" : "Las rutas"}</h1>
      </header>

      <div className="seg" role="group" aria-label="Para qué entrenas">
        {RUTAS.map((r) => <button key={r.id} ref={r.id === goal ? show : undefined} aria-pressed={r.id === goal} onClick={() => { setMore(false); onLook(r.id); }}>{r.label}</button>)}
      </div>

      <div className="card rt-intro">
        <p>{def.pitch}</p>
        <Trail goal={goal} progress={progress} now={now} />
        <p className="small muted">
          {left === 0
            ? `Las ${def.ids.length} técnicas aprendidas.`
            : `${def.ids.length - left} de ${def.ids.length} aprendidas. Practicando todos los días, lo que falta toma ${weeksLeft(left) === 1 ? "cerca de 1 semana" : `unas ${weeksLeft(left)} semanas`}.`}
        </p>
        {mine
          ? <span className="pill good"><IconCheck />Es la que sigue Hoy</span>
          : <button className="btn block" onClick={() => onChoose(goal)}>{goal === "todo" ? "Entrenar todo" : "Entrenar para esto"}</button>}
        {measure && <MeasureRow line={measure.line} onTap={() => onMeasure(goal)} />}
      </div>

      <div className="nodes rt-nodes">
        {def.ids.map((id, k) => [
          node(byId(id)),
          ...marks.filter((m) => m.at === k).map(({ opening: o }) => {
            const missing = o.needs.filter((x) => !learned(x)).length;
            const passed = o.kind === "caso" && casePassed(progress.log, CASE_BY_ID[o.id].id);
            return (
              <button key={`${o.kind}:${o.id}`} className={`rt-open${missing ? "" : " on"}`} onClick={() => onOpening(o)}>
                <span className="rt-mark num" aria-hidden="true">{passed ? <IconCheck /> : o.icon}</span>
                <span className="node-text">
                  <b>{o.title}</b>
                  <span className="small muted">{OPENING_KIND[o.kind]}{passed ? ", aprobado" : missing ? "" : ", listo para ti"}</span>
                </span>
                <IconChevron />
              </button>
            );
          }),
        ])}
      </div>

      {rest > 0 && (
        <div className="rt-rest">
          <p className="small muted">Después siguen las otras {rest}, en el orden de Aprender. Todas están abiertas desde ya.</p>
          {!more && <button className="link small" onClick={() => setMore(true)}>Ver las que siguen</button>}
          {more && <div className="nodes rt-nodes">{routeOrder(LESSONS, def.ids).slice(def.ids.length).map(node)}</div>}
        </div>
      )}
    </div>
  );
}
