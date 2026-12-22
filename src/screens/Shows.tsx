import type { ReactNode } from "react";
import { factsOfTier, fmt } from "../core/facts";
import { atLeast, rankOf } from "../core/mastery";
import { unlockedPowerTiers } from "../core/session";
import { DATE_SHOW, HIDDEN_SHOW, MAGIC_SHOW, SHOWS, SHOW_GOAL_MS, showRecord, type RootShowId, type Show, type ShowId } from "../core/shows";
import type { Progress } from "../core/storage";
import { LESSONS } from "../content/lessons";
import { Radical } from "../ui/Drill";
import { PATH_KEY } from "../core/magico";
import { HiddenTiles } from "./HiddenStage";
import { MagicArt } from "./MagicStage";
import { IconChevron, IconLock } from "../ui/icons";
import { LessonIcon } from "../ui/LessonIcon";

interface Props {
  progress: Progress;
  onLesson: (id: string) => void;
  onStage: (id: ShowId) => void;
  onRehearse: (id: ShowId) => void;
  /** el recorrido del cuadrado mágico, en 3 vueltas */
  onPath: () => void;
  onPracticeTier: (tier: Show["tier"]) => void;
}

const sec = (ms: number) => (ms / 1000).toFixed(1).replace(".", ",");

/** El número de muestra de cada show (la raíz es 67 y 37: los ejemplos de las lecciones). */
const ART: Record<RootShowId, { n: number; e: 3 | 5 }> = { cubica: { n: 67 ** 3, e: 3 }, quinta: { n: 37 ** 5, e: 5 } };

/** Shows que vienen (sin construir). */
const SOON = [
  { icon: "¹⁄₇", title: "Los decimales de 1/7", note: "142857 que gira" },
];

/** Los tres pasos de un show. El botón fuerte es el que toca: aprender primero; con la lección hecha, el público. */
function ShowActions({ done, minutes, onLesson, onRehearse, onStage }: { done: boolean; minutes: number; onLesson: () => void; onRehearse: () => void; onStage: () => void }) {
  return (
    <div className="show-actions">
      {done
        ? <button className="btn block show-live" onClick={onStage}><span className="live-dot" />Con público</button>
        : <button className="btn block" onClick={onLesson}>Aprender · {minutes} min</button>}
      <div className="row" style={{ gap: 8 }}>
        {done
          ? <button className="btn ghost" style={{ flex: 1 }} onClick={onLesson}>Lección</button>
          : <button className="btn ghost" style={{ flex: 1 }} onClick={onStage}>Con público</button>}
        <button className="btn line" style={{ flex: 1 }} onClick={onRehearse}>Ensayar</button>
      </div>
    </div>
  );
}

function ShowCard({ show, progress, onLesson, onStage, onRehearse, onPracticeTier }: Props & { show: Show }) {
  const lesson = LESSONS.find((l) => l.id === show.lessonId)!;
  const done = !!progress.lessons[lesson.id];
  const rec = showRecord(progress.log, show.id);
  const facts = factsOfTier(show.tier);
  const good = facts.filter((f) => atLeast(rankOf(progress.items[f.id], 3000, true), "fluido")).length;
  const open = unlockedPowerTiers(progress.items).includes(show.tier);
  const art = ART[show.id];
  const cubes = show.power === 3;
  const word = cubes ? "cubos" : "quintas";

  return (
    <div className="card show-card">
      <div className="show-art num" aria-hidden="true">
        <Radical n={art.e}>{fmt(art.n)}</Radical>
      </div>
      <div className="row between">
        <h2 className="card-title" style={{ fontSize: 24 }}>{show.title}</h2>
        {done && <span className="pill good" style={{ flex: "none" }}>Lección hecha</span>}
      </div>
      <p className="small muted">{show.pitch}</p>

      <div className="show-stats">
        <div>
          <b className="num">{rec.best === null ? "–" : `${sec(rec.best)} s`}</b>
          <span>récord del ensayo</span>
        </div>
        <div>
          <b className="num">{good}/{facts.length}</b>
          <span>{word} {cubes ? "consolidados" : "consolidadas"}</span>
        </div>
      </div>

      {open ? (
        good < facts.length && (
          <button className="show-prereq" onClick={() => onPracticeTier(show.tier)}>
            <span className="meter"><i style={{ width: `${(good / facts.length) * 100}%` }} /></span>
            <span className="small"><b>{cubes ? "Los cubos" : "Las quintas"} del 2 al 9</b> en el Arsenal: el show {cubes ? "los" : "las"} necesita de memoria.</span>
            <IconChevron />
          </button>
        )
      ) : (
        <p className="small muted show-lock"><IconLock /> Las quintas del Arsenal se abren con el 80% de los cubos. La lección ya está disponible.</p>
      )}

      <ShowActions done={done} minutes={lesson.minutes} onLesson={() => onLesson(lesson.id)} onRehearse={() => onRehearse(show.id)} onStage={() => onStage(show.id)} />
      {rec.recent !== null && (
        <p className="small muted">
          Últimos ensayos: {sec(rec.recent)} s de mediana. {rec.recent <= SHOW_GOAL_MS ? "Listo para el público." : `Meta de show: bajo ${sec(SHOW_GOAL_MS)} s.`}
        </p>
      )}
    </div>
  );
}

interface OtherProps extends Props {
  show: typeof DATE_SHOW | typeof HIDDEN_SHOW | typeof MAGIC_SHOW;
  art: ReactNode;
  /** qué cuentan los aciertos del ensayo */
  counts: string;
  /** la lección que conviene hacer antes, y por qué */
  base?: { id: string; why: string };
  /** otra práctica previa (el recorrido del cuadrado mágico) */
  prep?: ReactNode;
}

/** Shows sin potencias del Arsenal (fechas, dígito escondido y cuadrado mágico): piden algo antes de su lección. */
function OtherShowCard({ show, art, counts, base, prep, progress, onLesson, onStage, onRehearse }: OtherProps) {
  const lesson = LESSONS.find((l) => l.id === show.lessonId)!;
  const first = base && LESSONS.find((l) => l.id === base.id);
  const done = !!progress.lessons[lesson.id];
  const rec = showRecord(progress.log, show.id);
  const goal = show.goalMs;

  return (
    <div className="card show-card">
      <div className="show-art" aria-hidden="true">{art}</div>
      <div className="row between">
        <h2 className="card-title" style={{ fontSize: 24 }}>{show.title}</h2>
        {done && <span className="pill good" style={{ flex: "none" }}>Lección hecha</span>}
      </div>
      <p className="small muted">{show.pitch}</p>

      <div className="show-stats">
        <div>
          <b className="num">{rec.best === null ? "–" : `${sec(rec.best)} s`}</b>
          <span>récord del ensayo</span>
        </div>
        <div>
          <b className="num">{rec.correct}</b>
          <span>{counts}</span>
        </div>
      </div>

      {prep}
      {base && first && !progress.lessons[first.id] && (
        <button className="show-prereq with-icon" onClick={() => onLesson(first.id)}>
          <LessonIcon icon={first.icon} size={36} />
          <span className="small"><b>Primero, {first.title.charAt(0).toLowerCase() + first.title.slice(1)}</b>: {base.why}</span>
          <IconChevron />
        </button>
      )}

      <ShowActions done={done} minutes={lesson.minutes} onLesson={() => onLesson(lesson.id)} onRehearse={() => onRehearse(show.id)} onStage={() => onStage(show.id)} />
      {rec.recent !== null && (
        <p className="small muted">
          Últimos ensayos: {sec(rec.recent)} s de mediana. {rec.recent <= goal ? "Listo para el público." : `Meta de show: bajo ${sec(goal)} s.`}
        </p>
      )}
    </div>
  );
}

export function Shows(props: Props) {
  const pathDone = props.progress.log.some((e) => e.key === PATH_KEY && e.ok);
  return (
    <div className="screen">
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <span className="eyebrow">Para impresionar</span>
        <h1 className="title-xl">Shows</h1>
        <p className="muted">Hazañas para hacer frente a otra persona. Cada una con su lección, un ensayo cronometrado y un modo en vivo.</p>
      </div>

      {SHOWS.map((s) => <ShowCard key={s.id} show={s} {...props} />)}
      <OtherShowCard
        {...props} show={DATE_SHOW} counts="fechas acertadas"
        art={<div className="cal-page"><b>domingo</b><span className="num">20</span><i>julio · 1969</i></div>}
        base={{ id: "cal", why: "las fechas ancla de cada mes. El show suma el año." }}
      />
      <OtherShowCard
        {...props} show={HIDDEN_SHOW} counts="dígitos acertados"
        art={<HiddenTiles digits="143598" hole={2} />}
        base={{ id: "nueve", why: "el show es esa prueba, al revés." }}
      />
      <OtherShowCard
        {...props} show={MAGIC_SHOW} counts="cuadrados a la primera"
        art={<MagicArt />}
        prep={
          <button className="show-prereq with-icon" onClick={props.onPath}>
            <LessonIcon icon="1→16" size={36} />
            <span className="small">{pathDone ? <><b>Repasar el recorrido</b>: una vuelta antes de salir a escena.</> : <><b>Primero, el recorrido</b>: el orden de las 16 casillas, en 3 vueltas.</>}</span>
            <IconChevron />
          </button>
        }
      />

      <div className="path-head" style={{ marginTop: 6 }}>
        <span className="eyebrow">Próximamente</span>
      </div>
      <div className="card" style={{ gap: 4, padding: "8px 18px" }}>
        {SOON.map((s) => (
          <div key={s.title} className="lesson-card locked" style={{ padding: "10px 0" }}>
            <LessonIcon icon={s.icon} size={44} />
            <span style={{ display: "flex", flexDirection: "column" }}>
              <span className="eyebrow" style={{ fontSize: 11 }}>{s.note}</span>
              <span style={{ fontWeight: 650 }}>{s.title}</span>
            </span>
            <IconLock />
          </div>
        ))}
      </div>
    </div>
  );
}
