import { factsOfTier, fmt } from "../core/facts";
import { atLeast, rankOf } from "../core/mastery";
import { unlockedPowerTiers } from "../core/session";
import { SHOWS, SHOW_GOAL_MS, showRecord, type Show, type ShowId } from "../core/shows";
import type { Progress } from "../core/storage";
import { LESSONS } from "../content/lessons";
import { Radical } from "../ui/Drill";
import { IconChevron, IconLock } from "../ui/icons";

interface Props {
  progress: Progress;
  onLesson: (id: string) => void;
  onStage: (id: ShowId) => void;
  onRehearse: (id: ShowId) => void;
  onPracticeTier: (tier: Show["tier"]) => void;
}

const sec = (ms: number) => (ms / 1000).toFixed(1).replace(".", ",");

/** El número de muestra de cada show (la raíz es 67 y 37: los ejemplos de las lecciones). */
const ART: Record<ShowId, { n: number; e: 3 | 5 }> = { cubica: { n: 67 ** 3, e: 3 }, quinta: { n: 37 ** 5, e: 5 } };

/** Shows que vienen (sin construir). */
const SOON = [
  { icon: "31", title: "El día de cualquier fecha", note: "Calendario de memoria" },
  { icon: "¹⁄₇", title: "Los decimales de 1/7", note: "142857 que gira" },
  { icon: "?", title: "El dígito escondido", note: "Prueba del 9" },
];

function ShowCard({ show, progress, onLesson, onStage, onRehearse, onPracticeTier }: Props & { show: Show }) {
  const lesson = LESSONS.find((l) => l.id === show.lessonId)!;
  const done = !!progress.lessons[lesson.id];
  const rec = showRecord(progress.log, show.id);
  const facts = factsOfTier(show.tier);
  const good = facts.filter((f) => atLeast(rankOf(progress.items[f.id], 3000, true), "fluido")).length;
  const open = unlockedPowerTiers(progress.items).includes(show.tier);
  const art = ART[show.id];
  const word = show.power === 3 ? "cubos" : "quintas";

  return (
    <div className="card show-card">
      <div className="show-art num" aria-hidden="true">
        <Radical n={art.e}>{fmt(art.n)}</Radical>
      </div>
      <div className="row between">
        <h2 className="card-title" style={{ fontSize: 24 }}>{show.title}</h2>
        {done ? <span className="pill good">Lección hecha</span> : <span className="pill accent">{lesson.minutes} min para aprender</span>}
      </div>
      <p className="small muted">{show.pitch}</p>

      <div className="show-stats">
        <div>
          <b className="num">{rec.best === null ? "–" : `${sec(rec.best)} s`}</b>
          <span>récord del ensayo</span>
        </div>
        <div>
          <b className="num">{good}/{facts.length}</b>
          <span>{word} consolidados</span>
        </div>
      </div>

      {open ? (
        good < facts.length && (
          <button className="show-prereq" onClick={() => onPracticeTier(show.tier)}>
            <span className="meter"><i style={{ width: `${(good / facts.length) * 100}%` }} /></span>
            <span className="small"><b>Los {word} del 2 al 9</b> en el Arsenal: el show los necesita de memoria.</span>
            <IconChevron />
          </button>
        )
      ) : (
        <p className="small muted show-lock"><IconLock /> Las quintas del Arsenal se abren con el 80% de los cubos. La lección ya está disponible.</p>
      )}

      <div className="show-actions">
        <button className="btn block show-live" onClick={() => onStage(show.id)}>
          <span className="live-dot" />Con público
        </button>
        <div className="row" style={{ gap: 8 }}>
          <button className="btn ghost" style={{ flex: 1 }} onClick={() => onLesson(lesson.id)}>{done ? "Lección" : "Aprender"}</button>
          <button className="btn line" style={{ flex: 1 }} onClick={() => onRehearse(show.id)}>Ensayar</button>
        </div>
      </div>
      {rec.recent !== null && (
        <p className="small muted">
          Últimos ensayos: {sec(rec.recent)} s de mediana. {rec.recent <= SHOW_GOAL_MS ? "Listo para el público." : `Meta de show: bajo ${sec(SHOW_GOAL_MS)} s.`}
        </p>
      )}
    </div>
  );
}

export function Shows(props: Props) {
  return (
    <div className="screen">
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <span className="eyebrow">Para impresionar</span>
        <h1 className="title-xl">Shows</h1>
        <p className="muted">Hazañas para hacer frente a otra persona. Cada una con su lección, un ensayo cronometrado y un modo en vivo.</p>
      </div>

      {SHOWS.map((s) => <ShowCard key={s.id} show={s} {...props} />)}

      <div className="path-head" style={{ marginTop: 6 }}>
        <span className="eyebrow">Próximamente</span>
      </div>
      <div className="card" style={{ gap: 4, padding: "8px 18px" }}>
        {SOON.map((s) => (
          <div key={s.title} className="lesson-card locked" style={{ padding: "10px 0", borderBottom: "1px solid var(--line)" }}>
            <span className="lesson-icon" style={{ width: 44, height: 44, fontSize: 18 }}>{s.icon}</span>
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
