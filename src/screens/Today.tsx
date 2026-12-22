import type { ReactNode } from "react";
import { FACTS, FACT_BY_ID, TIERS, tierOf } from "../core/facts";
import { atLeast, rankOf } from "../core/mastery";
import { tierProgress, unlockedTiers } from "../core/session";
import { isDue } from "../core/srs";
import type { OpenSession } from "../core/sesion";
import { dayKey, streak, type Progress } from "../core/storage";
import { LESSONS } from "../content/lessons";
import { FIX_DAYS, lessonLadder, lessonPacing } from "../core/ladder";
import { Ring } from "../ui/Ring";
import { LessonIcon } from "../ui/LessonIcon";
import { guardaRecent } from "../core/guarda";
import { Beads, markOf, type Mark } from "../ui/Drill";
import { MiniMap } from "../ui/FactGrid";
import { TALK_TURNS, talkLast, type OpenTalk } from "../core/conversa";
import { IconCase, IconChevron, IconEar, IconHold, IconPressure, IconRoute, IconSettings, IconTalk } from "../ui/icons";
import { earRecent } from "../core/oido";
import { pressureBest } from "../core/presion";
import { caseKey, caseOfDay, clock } from "../core/casos";
import { routeReady, routeScore } from "../core/route";

interface Props {
  progress: Progress;
  now: number;
  /** hoy practicaste, pero la sesión quedó a medias */
  open: OpenSession | null;
  /** ronda de Conversación de hoy que quedó a medias */
  talkOpen: OpenTalk | null;
  onDiagnostic: () => void;
  onSession: () => void;
  onLesson: (id: string) => void;
  onTechnique: (id: string) => void;
  onSettings: () => void;
  onArsenal: () => void;
  onGuarda: () => void;
  onCase: (id: string) => void;
  onRoute: () => void;
  onEar: () => void;
  onPressure: () => void;
  onTalk: () => void;
}

const BACKUP_NUDGE_DAYS = 14;

const fecha = (t: number) =>
  new Date(t).toLocaleDateString("es-CL", { weekday: "long", day: "numeric", month: "long" });

const saludo = (t: number) => {
  const h = new Date(t).getHours();
  return h < 6 ? "Buenas noches" : h < 12 ? "Buenos días" : h < 20 ? "Buenas tardes" : "Buenas noches";
};

/** Las respuestas de hoy como cuentas (máximo 40, las últimas). */
function todayMarks(p: Progress, now: number): Mark[] {
  const today = dayKey(now);
  return p.log
    .filter((e) => e.mode !== "previo" && e.mode !== "calibra" && dayKey(e.at) === today)
    .slice(-40)
    .map((e) => {
      const f = FACT_BY_ID[e.key];
      const fastMs = f ? tierOf(f.tier).targetMs : 0;
      return markOf({ ok: e.ok, ms: e.ms, skipped: !!e.skip }, fastMs);
    });
}

export function Today({ progress, now, open, talkOpen, onDiagnostic, onSession, onLesson, onTechnique, onSettings, onArsenal, onGuarda, onCase, onRoute, onEar, onPressure, onTalk }: Props) {
  const items = progress.items;
  const seen = FACTS.filter((f) => items[f.id]?.history.length).length;
  const due = Object.entries(items).filter(([, s]) => s.history.length && isDue(s, now)).length;
  const mastered = FACTS.filter((f) => atLeast(rankOf(items[f.id], 3000, true), "fluido")).length;
  const tiers = unlockedTiers(items);
  const current = TIERS.find((t) => t.id === tiers[tiers.length - 1])!;
  const tp = tierProgress(items, current.id);
  // lo nuevo de a uno: la siguiente técnica se sugiere cuando todas las aprendidas están Fijadas
  const pace = lessonPacing(progress, LESSONS, now);
  const nextLesson = pace.next;
  const fixing = pace.fixing[0];
  const fixState = fixing ? lessonLadder(progress, fixing, now) : null;
  const days = streak(progress.stats.days, now);
  const doneToday = !open && progress.stats.days.includes(dayKey(now));
  // a medias: la fila de cuentas muestra lo respondido y los huecos que faltan
  const half = !!open?.marks.length;
  const marks = half ? open!.marks : todayMarks(progress, now);
  const fastN = marks.filter((m) => m === "fast").length;
  const planned = half ? open!.total - open!.marks.length : progress.settings.sessionLength;
  // Recordatorio suave de respaldo: con algo de progreso y sin respaldo en 14 días.
  const lastBackup = progress.meta.lastBackupAt;
  const backupNudge = progress.stats.answers >= 100 && (lastBackup === null || now - lastBackup > BACKUP_NUDGE_DAYS * 86_400_000);
  // mini caso del día: aparece cuando ya aprendiste la lección que lo abre
  const caso = caseOfDay((id) => !!progress.lessons[id], progress.log, Math.floor((now - new Date(now).getTimezoneOffset() * 60_000) / 86_400_000));
  const casoToday = caso ? progress.log.filter((e) => e.key === caseKey(caso.id) && e.mode === "caso" && dayKey(e.at) === dayKey(now)) : [];
  const casoOk = casoToday.filter((e) => e.ok).map((e) => e.ms);
  const learned = (id: string) => !!progress.lessons[id];
  // un solo botón fuerte: la sesión; cuando ya está hecha, la técnica nueva
  const sessionDone = doneToday && due === 0;
  const newIsMain = sessionDone && !!nextLesson && pace.ready;

  return (
    <div className="screen">
      <header className="today-head">
        <div>
          <span className="eyebrow">{fecha(now)}</span>
          <h1 className="title-xl">{saludo(now)}</h1>
        </div>
        <button className="close" onClick={onSettings} aria-label="Ajustes"><IconSettings /></button>
      </header>

      {seen === 0 ? (
        <>
          <div className="card hero">
            <span className="pill accent">Primer paso</span>
            <h2 className="hero-title">Tu diagnóstico</h2>
            <p className="muted">36 tablas del 2 al 9. La app mide cuánto tardas en cada una para saber cuáles ya recuerdas y cuáles todavía calculas.</p>
            <p className="small muted">Unos 3 minutos. Equivocarse acá es información.</p>
            <Beads marks={Array.from({ length: 36 }, () => null)} />
            <button className="btn block" onClick={onDiagnostic}>Empezar diagnóstico</button>
          </div>
          <div className="card start-plan">
            <span className="eyebrow">Después, unos minutos al día</span>
            <ol>
              <li><span className="num">1</span><span><b>Sesión de hoy</b><span className="small muted">Un repaso corto y mezclado, con lo que te cuesta más.</span></span></li>
              <li><span className="num">2</span><span><b>Una técnica nueva</b><span className="small muted">De a una: el truco, por qué funciona y práctica.</span></span></li>
              <li><span className="num">3</span><span><b>Lo aprendido vuelve solo</b><span className="small muted">Cada técnica reaparece justo antes de que se te olvide.</span></span></li>
            </ol>
          </div>
        </>
      ) : (
        <div className={`card${newIsMain ? "" : " hero"}`}>
          <div className="row between">
            <span className={`pill${sessionDone ? " good" : " accent"}`}>{half ? "A medias" : sessionDone ? "Hecha" : doneToday ? "Sesión extra" : "Sesión de hoy"}</span>
            <span className="small muted">{half ? (planned === 1 ? "Queda 1 pregunta" : `Quedan ${planned} preguntas`) : `${planned} preguntas`}, {planned < 8 ? "1 min" : `unos ${Math.round(planned / 5)} min`}</span>
          </div>
          <h2 className="hero-title">
            {due === 1 ? "1 repaso te espera" : due > 0 ? `${due} repasos te esperan` : half ? "Ya vas en camino" : doneToday ? "Hoy ya cumpliste" : "Estás al día"}
          </h2>
          <p className="muted">
            {half
              ? "Lo que respondiste ya quedó guardado. Sigue cuando quieras con lo que falta."
              : due > planned
              ? "Van primero los más atrasados. Lo que no alcance queda para la próxima."
              : due > 0
              ? "Repasos vencidos, algunos hechos nuevos y lo más lento, mezclados."
              : doneToday ? "Todo lo que toca está al día. Una vuelta extra afianza lo más lento." : "Nada vencido. Practicar igual afianza lo más lento."}
          </p>
          {marks.length > 0 ? (
            <div className="today-beads">
              <Beads marks={half ? [...marks, ...Array.from({ length: planned }, () => null)] : marks} />
              <span className="small muted">{half ? "Vas" : "Hoy"}: {marks.filter((m) => m === "fast" || m === "ok").length} de {marks.length} bien, {fastN} {fastN === 1 ? "rápida" : "rápidas"}</span>
            </div>
          ) : (
            <Beads marks={Array.from({ length: planned }, () => null)} />
          )}
          <button className={`btn block${newIsMain ? " ghost" : ""}`} onClick={onSession}>{half ? "Seguir" : due > 0 ? "Empezar" : "Practicar"}</button>
        </div>
      )}

      {seen > 0 && nextLesson && !pace.ready && fixing && fixState && (
        <div className="card fixing-card">
          <button className="lesson-card" onClick={() => onTechnique(fixing.id)}>
            <Ring level={fixState.level} icon={fixing.icon} size={52} />
            <span className="lc-text">
              <span className="eyebrow">Fijando{pace.fixing.length > 1 ? `, y ${pace.fixing.length - 1} más` : ""}</span>
              <b className="card-title">{fixing.title}</b>
              <span className="rung-days small muted">
                {Array.from({ length: FIX_DAYS }, (_, d) => <i key={d} className={d < fixState.okDays ? "on" : ""} />)}
                {fixState.okDays} de {FIX_DAYS} días bien
              </span>
            </span>
            <IconChevron />
          </button>
          <p className="small muted">Lo nuevo va de a uno: {nextLesson.title} se abre acá cuando esta quede fijada, y de eso se encarga tu sesión.</p>
          <button className="link small" style={{ alignSelf: "flex-start" }} onClick={() => onLesson(nextLesson.id)}>Empezar {nextLesson.title} igual</button>
        </div>
      )}

      {seen > 0 && nextLesson && pace.ready && (
        <div className={`card new-card${newIsMain ? " hero" : ""}`}>
          <button className="lesson-card" onClick={() => onLesson(nextLesson.id)}>
            <LessonIcon icon={nextLesson.icon} />
            <span className="lc-text">
              <span className="eyebrow">Nueva técnica, {nextLesson.minutes} min</span>
              <b className="card-title">{nextLesson.title}</b>
              <span className="small muted">{nextLesson.subtitle}</span>
            </span>
            {!newIsMain && <IconChevron />}
          </button>
          {newIsMain && <button className="btn block" onClick={() => onLesson(nextLesson.id)}>Aprender</button>}
        </div>
      )}

      {seen > 0 && (() => {
        const g = guardaRecent(progress.log);
        const ear = earRecent(progress.log);
        const best = pressureBest(progress.log, "tablas");
        const talk = talkLast(progress.log);
        const sc = routeScore(progress.log);
        const tiles: { id: string; icon: ReactNode; title: string; line: string; go: () => void }[] = [
          { id: "guarda", icon: <IconHold />, title: "Guarda y calcula", line: g.played ? `${g.digits} cifras · ${g.ok} de ${g.played}` : `Retén ${g.digits} cifras`, go: onGuarda },
          { id: "oido", icon: <IconEar />, title: "De oído", line: ear.played ? `${ear.ok} de ${ear.played} bien` : "La app te lo dicta", go: onEar },
          { id: "presion", icon: <IconPressure />, title: "Bajo presión", line: best !== null ? `Récord ${best}` : "3 vidas y reloj", go: onPressure },
          { id: "conversa", icon: <IconTalk />, title: "Conversación", line: talkOpen ? `A medias, ${talkOpen.results.length} de ${talkOpen.scenes.length * TALK_TURNS}` : talk ? `Última: ${talk.ok} de ${talk.total}` : "Una reunión hablada", go: onTalk },
          ...(routeReady(learned) ? [{ id: "ruta", icon: <IconRoute />, title: "Elige la ruta", line: sc.total > 0 ? `${sc.ok} de ${sc.total} bien` : "¿Qué técnica uso?", go: onRoute }] : []),
          ...(caso ? [{ id: "caso", icon: <IconCase />, title: "Mini caso del día", line: casoOk.length ? `Hecho en ${clock(Math.min(...casoOk))}` : caso.title, go: () => onCase(caso.id) }] : []),
        ];
        return (
          <section className="practice">
            <span className="eyebrow">Más práctica, cuando quieras</span>
            <div className="modes">
              {tiles.map((t) => (
                <button key={t.id} className={`mode-tile m-${t.id}`} onClick={t.go}>
                  <span className="mode-ico">{t.icon}</span>
                  <b>{t.title}</b>
                  <small>{t.line}</small>
                </button>
              ))}
            </div>
          </section>
        );
      })()}

      {seen > 0 && (
        <section className="card progress-card">
          <button className="arsenal-card" onClick={onArsenal}>
            <div className="arsenal-text">
              <span className="eyebrow">Arsenal, nivel {current.id}</span>
              <h3 className="card-title">{current.name}</h3>
              <span className="small muted">{tp.good} de {tp.total} consolidados{tp.provisional > 0 ? `, ${tp.provisional} en camino` : ""}</span>
              <div className="meter two"><i style={{ width: `${tp.share * 100}%` }} /><i className="prov" style={{ width: `${tp.provShare * 100}%` }} /></div>
              <span className="small muted">
                {current.id === "A4" ? "Último nivel del Arsenal." : "Con el 80% se abre el nivel siguiente."}
              </span>
            </div>
            <MiniMap tier={current.id} items={items} now={now} />
          </button>
          <div className="mini-stats">
            <span><b className="num">{days}</b>{days === 1 ? "día seguido" : "días seguidos"}</span>
            <span><b className="num">{mastered}<small>/{FACTS.length}</small></b>consolidados</span>
            <span><b className="num">{progress.stats.answers.toLocaleString("es-CL")}</b>respuestas</span>
          </div>
        </section>
      )}

      {backupNudge && (
        <button className="card nudge" onClick={onSettings}>
          <span className="small"><b>Respalda tu progreso.</b> {lastBackup === null ? "Todavía no tienes un respaldo." : "Tu último respaldo tiene más de dos semanas."} Toma 10 segundos.</span>
          <IconChevron />
        </button>
      )}
    </div>
  );
}
