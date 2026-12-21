import { FACTS, FACT_BY_ID, TIERS, tierOf } from "../core/facts";
import { atLeast, rankOf } from "../core/mastery";
import { tierProgress, unlockedTiers } from "../core/session";
import { isDue } from "../core/srs";
import { dayKey, streak, type Progress } from "../core/storage";
import { LESSONS } from "../content/lessons";
import { FIX_DAYS, lessonLadder, lessonPacing } from "../core/ladder";
import { Ring } from "../ui/Ring";
import { GUARDA_MAX, GUARDA_PASS, GUARDA_ROUNDS, guardaRecent } from "../core/guarda";
import { Beads, markOf, type Mark } from "../ui/Drill";
import { MiniMap } from "../ui/FactGrid";
import { talkLast } from "../core/conversa";
import { IconChevron, IconEar, IconPressure, IconSettings, IconTalk } from "../ui/icons";
import { earRecent } from "../core/oido";
import { pressureBest } from "../core/presion";
import { bestCaseMs, caseKey, caseOfDay, clock } from "../core/casos";
import { ROUTE_ROUND, routeReady, routeScore } from "../core/route";

interface Props {
  progress: Progress;
  now: number;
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
    .filter((e) => e.mode !== "previo" && dayKey(e.at) === today)
    .slice(-40)
    .map((e) => {
      const f = FACT_BY_ID[e.key];
      const fastMs = f ? tierOf(f.tier).targetMs : 0;
      return markOf({ ok: e.ok, ms: e.ms, skipped: !!e.skip }, fastMs);
    });
}

export function Today({ progress, now, onDiagnostic, onSession, onLesson, onTechnique, onSettings, onArsenal, onGuarda, onCase, onRoute, onEar, onPressure, onTalk }: Props) {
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
  const doneToday = progress.stats.days.includes(dayKey(now));
  const marks = todayMarks(progress, now);
  const planned = progress.settings.sessionLength;
  // Recordatorio suave de respaldo: con algo de progreso y sin respaldo en 14 días.
  const lastBackup = progress.meta.lastBackupAt;
  const backupNudge = progress.stats.answers >= 100 && (lastBackup === null || now - lastBackup > BACKUP_NUDGE_DAYS * 86_400_000);
  // mini caso del día: aparece cuando ya aprendiste la lección que lo abre
  const caso = caseOfDay((id) => !!progress.lessons[id], progress.log, Math.floor((now - new Date(now).getTimezoneOffset() * 60_000) / 86_400_000));
  const casoToday = caso ? progress.log.filter((e) => e.key === caseKey(caso.id) && e.mode === "caso" && dayKey(e.at) === dayKey(now)) : [];
  const casoBest = caso ? bestCaseMs(progress.log, caso.id) : null;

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
        <div className="card hero">
          <span className="pill accent">Primer paso</span>
          <h2 className="hero-title">Tu diagnóstico</h2>
          <p className="muted">36 tablas del 2 al 9. La app mide cuánto tardas en cada una para saber cuáles ya recuerdas y cuáles todavía calculas.</p>
          <p className="small muted">Unos 3 minutos. Equivocarse acá es información.</p>
          <Beads marks={Array.from({ length: 36 }, () => null)} />
          <button className="btn block" onClick={onDiagnostic}>Empezar diagnóstico</button>
        </div>
      ) : (
        <div className="card hero">
          <div className="row between">
            <span className="pill accent">{doneToday ? "Sesión extra" : "Sesión de hoy"}</span>
            <span className="small muted">{planned} preguntas, unos {Math.round(planned / 5)} min</span>
          </div>
          <h2 className="hero-title">
            {due === 1 ? "1 repaso te espera" : due > 0 ? `${due} repasos te esperan` : doneToday ? "Hoy ya cumpliste" : "Estás al día"}
          </h2>
          <p className="muted">
            {due > 0
              ? "Repasos vencidos, algunos hechos nuevos y lo más lento, mezclados."
              : doneToday ? "Todo lo que toca está al día. Una vuelta extra afianza lo más lento." : "Nada vencido. Practicar igual afianza lo más lento."}
          </p>
          {marks.length > 0 ? (
            <div className="today-beads">
              <Beads marks={marks} />
              <span className="small muted">Hoy: {marks.filter((m) => m === "fast" || m === "ok").length} de {marks.length} bien, {marks.filter((m) => m === "fast").length} rápidas</span>
            </div>
          ) : (
            <Beads marks={Array.from({ length: planned }, () => null)} />
          )}
          <button className="btn block" onClick={onSession}>{due > 0 ? "Empezar" : "Practicar"}</button>
        </div>
      )}

      <div className="stats3">
        <div className="stat"><b>{days}</b><span>{days === 1 ? "día seguido" : "días seguidos"}</span></div>
        <div className="stat"><b>{mastered}</b><span>de {FACTS.length} consolidados</span></div>
        <div className="stat"><b>{progress.stats.answers.toLocaleString("es-CL")}</b><span>respuestas</span></div>
      </div>

      <button className="card arsenal-card" onClick={onArsenal}>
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

      {seen > 0 && (() => {
        const g = guardaRecent(progress.log);
        return (
          <button className="card guarda-card" onClick={onGuarda}>
            <div className="row">
              <span className="guarda-art num" aria-hidden="true">{"•".repeat(Math.min(g.digits, 4))}</span>
              <span style={{ display: "flex", flexDirection: "column", gap: 3, textAlign: "left", minWidth: 0 }}>
                <span className="eyebrow">Retener · {g.digits} cifras</span>
                <b className="card-title">Guarda y calcula</b>
                <span className="small muted">Un número aparece 2 segundos, se esconde y operas con él. Unos 2 minutos.</span>
              </span>
              <IconChevron />
            </div>
            {g.played > 0 && (
              <div className="row" style={{ gap: 10 }}>
                <span className="guarda-dots" aria-hidden="true">{Array.from({ length: GUARDA_ROUNDS }, (_, k) => <i key={k} className={k < g.ok ? "on" : ""} />)}</span>
                <span className="small muted">{g.ok} de {g.played} bien{g.digits < GUARDA_MAX ? ` · con ${GUARDA_PASS} subes a ${g.digits + 1}` : ""}</span>
              </div>
            )}
          </button>
        );
      })()}

      {seen > 0 && (() => {
        const ear = earRecent(progress.log);
        const best = pressureBest(progress.log, "tablas");
        const talk = talkLast(progress.log);
        return (
          <div className="card modes-card">
            <div className="row between">
              <span className="eyebrow">Modos · lo que sabes, de otra forma</span>
            </div>
            <div className="modes">
              <button className="mode-tile" onClick={onEar}>
                <span className="mode-ico"><IconEar /></span>
                <b>De oído</b>
                <small>{ear.played ? `${ear.ok} de ${ear.played} bien` : "La app lo dice"}</small>
              </button>
              <button className="mode-tile" onClick={onPressure}>
                <span className="mode-ico"><IconPressure /></span>
                <b>Bajo presión</b>
                <small>{best !== null ? `Récord ${best}` : "3 vidas, reloj"}</small>
              </button>
              <button className="mode-tile wide" onClick={onTalk}>
                <span className="mode-ico"><IconTalk /></span>
                <span><b>Conversación</b><small>{talk ? `Última: ${talk.ok} de ${talk.total} bien · ${talk.onTime} a tiempo` : "Una reunión hablada, 3 preguntas encadenadas"}</small></span>
                <IconChevron />
              </button>
            </div>
          </div>
        );
      })()}

      {routeReady((id) => !!progress.lessons[id]) && (() => {
        const sc = routeScore(progress.log);
        const recent = progress.log.filter((e) => e.mode === "ruta" && e.key.startsWith("r:")).slice(-ROUTE_ROUND);
        return (
          <button className="card route-card" onClick={onRoute}>
            <div className="row">
              <span className="route-art" aria-hidden="true"><i /><i className="on" /><i /></span>
              <span style={{ display: "flex", flexDirection: "column", gap: 3, textAlign: "left", minWidth: 0 }}>
                <span className="eyebrow">Elige la ruta · {ROUTE_ROUND} problemas</span>
                <b className="card-title">¿Qué técnica uso?</b>
                <span className="small muted">Primero eliges la ruta, después calculas. Unos 2 minutos.</span>
              </span>
              <IconChevron />
            </div>
            {sc.total > 0 && (
              <div className="row" style={{ gap: 10 }}>
                <span className="guarda-dots" aria-hidden="true">{recent.map((e, k) => <i key={k} className={e.ok ? "on" : ""} />)}</span>
                <span className="small muted">{sc.ok} de {sc.total} rutas bien</span>
              </div>
            )}
          </button>
        );
      })()}

      {caso && (
        <button className="card case-card" onClick={() => onCase(caso.id)}>
          <div className="row">
            <span className="case-icon num" aria-hidden="true">{caso.icon}</span>
            <span style={{ display: "flex", flexDirection: "column", gap: 3, textAlign: "left", minWidth: 0 }}>
              <span className="eyebrow">Mini caso del día · {caso.stepCount} pasos · meta {clock(caso.goalMs)}</span>
              <b className="card-title">{caso.title}</b>
              <span className="small muted">
                {casoToday.some((e) => e.ok)
                  ? `Hecho hoy en ${clock(Math.min(...casoToday.filter((e) => e.ok).map((e) => e.ms)))}. Otra vez trae números nuevos.`
                  : casoBest !== null ? `${caso.subtitle}. Tu mejor: ${clock(casoBest)}.` : `${caso.subtitle}. Una cuenta de entrevista, de punta a punta.`}
              </span>
            </span>
            <IconChevron />
          </div>
        </button>
      )}

      {backupNudge && (
        <button className="card nudge" onClick={onSettings}>
          <span className="small"><b>Respalda tu progreso.</b> {lastBackup === null ? "Todavía no tienes un respaldo." : "Tu último respaldo tiene más de dos semanas."} Toma 10 segundos.</span>
          <IconChevron />
        </button>
      )}

      {nextLesson && !pace.ready && fixing && fixState && (
        <div className="card fixing-card">
          <button className="lesson-card" onClick={() => onTechnique(fixing.id)}>
            <Ring level={fixState.level} icon={fixing.icon} size={52} />
            <span style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <span className="eyebrow">Fijando{pace.fixing.length > 1 ? `, y ${pace.fixing.length - 1} más` : ""}</span>
              <b className="card-title">{fixing.title}</b>
              <span className="rung-days small muted">
                {Array.from({ length: FIX_DAYS }, (_, d) => <i key={d} className={d < fixState.okDays ? "on" : ""} />)}
                {fixState.okDays} de {FIX_DAYS} días bien
              </span>
            </span>
            <IconChevron />
          </button>
          <p className="small muted">Lo nuevo de a uno: {nextLesson.title} se abre aquí cuando esta quede fijada. Los repasos de Hoy se encargan.</p>
          <button className="link small" style={{ alignSelf: "flex-start" }} onClick={() => onLesson(nextLesson.id)}>Empezar {nextLesson.title} igual</button>
        </div>
      )}

      {nextLesson && pace.ready && (
        <button className="card lesson-card" onClick={() => onLesson(nextLesson.id)}>
          <span className="lesson-icon">{nextLesson.icon}</span>
          <span style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <span className="eyebrow">Nueva técnica, {nextLesson.minutes} min</span>
            <b className="card-title">{nextLesson.title}</b>
            <span className="small muted">{nextLesson.subtitle}</span>
          </span>
          <IconChevron />
        </button>
      )}
    </div>
  );
}
