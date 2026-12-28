import { useState } from "react";
import { LESSONS } from "../content/lessons";
import type { Lesson } from "../content/lessons/types";
import { VISUALS } from "../content/lessons/visuals";
import { META, OPS, TRAMOS, exampleOf, tramoLabel } from "../content/learn";
import { skillKey } from "../core/daily";
import { FIX_DAYS, STAGES, STAGE_LABEL, STAGE_RULE, daysUntilDue, lessonLadder } from "../core/ladder";
import { toRefresh } from "../core/aldia";
import { isGiven, isShort, shortMinutes } from "../core/medir";
import type { Progress } from "../core/storage";
import { IconBack, IconChevron } from "../ui/icons";
import { keepTogether } from "../ui/text";
import { Ring, STEP_COLOR } from "../ui/Ring";

interface Props {
  lesson: Lesson;
  progress: Progress;
  now: number;
  onBack: () => void;
  onLesson: (id: string) => void;
  onReview: (id: string) => void;
  onOpen: (id: string) => void;
  onCalibra: () => void;
  onBoleta: () => void;
}

const sec = (ms: number) => (ms / 1000).toFixed(1).replace(".", ",");
const RUNGS = STAGES.slice(1) as Exclude<(typeof STAGES)[number], "nueva">[];

/** Ficha de una técnica: de dónde viene, en qué peldaño está y qué falta para el siguiente. */
export function TechniqueSheet({ lesson, progress, now, onBack, onLesson, onReview, onOpen, onCalibra, onBoleta }: Props) {
  const [why, setWhy] = useState(false);
  const meta = META[lesson.id];
  const s = lessonLadder(progress, lesson, now);
  const learned = s.stage !== "nueva";
  const given = isGiven(progress.lessons[lesson.id]);
  const short = isShort(progress, lesson.id);
  const forgotten = toRefresh(progress).includes(lesson.id);
  const st = progress.items[skillKey(lesson.id)];
  const days = daysUntilDue(st, now);
  const whyStep = lesson.steps.find((x) => x.type === "why");
  const Visual = whyStep && "visual" in whyStep ? VISUALS[whyStep.visual] : undefined;
  const opLabel = OPS.find((o) => o.id === meta.op)!.label;
  const t = TRAMOS.find((x) => x.n === meta.tramo);
  const tramo = t ? `tramo ${meta.tramo}${t.title.toLowerCase().includes(opLabel.toLowerCase()) ? "" : `, ${t.title.toLowerCase()}`}` : tramoLabel(meta);
  const confuses = meta.confuses.map((id) => LESSONS.find((l) => l.id === id)!).filter(Boolean);

  const when = !learned
    ? "Entra a tus repasos cuando apruebes el jefe."
    : forgotten ? `Al volver a medirla no salió. Una lección corta la trae de vuelta; igual ${days <= 1 ? "vuelve mañana" : `vuelve en ${days} días`} a tus sesiones.`
    : s.fading ? "Su repaso venció hace días: hoy es buen momento."
    : days === 0 ? "Le toca repaso hoy." : days === 1 ? "Próximo repaso mañana." : `Próximo repaso en ${days} días.`;

  return (
    <div className="drill">
      <div className="drill-top">
        <button className="close" onClick={onBack} aria-label="Volver"><IconBack /></button>
        <span className="eyebrow" style={{ flex: 1 }}>{opLabel} · {tramo}</span>
      </div>

      <div className="lesson-body tech">
        <div className="tech-head">
          <Ring level={s.level} icon={lesson.icon} size={76} fading={s.fading} />
          <div style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0 }}>
            <h1 className="title-xl" style={{ fontSize: 30 }}>{lesson.title}</h1>
            <span className="small muted">Origen: {meta.origin}</span>
          </div>
        </div>

        <div className="tech-example">
          <span className="num">{exampleOf(lesson.id)}</span>
          <span className="small muted">Meta en el repaso: {sec(lesson.targetMs)} s</span>
        </div>

        <div className="card ladder">
          <div className="row between">
            <span className="eyebrow">Escalera</span>
            <span className={`pill${learned ? " good" : " accent"}`}>{STAGE_LABEL[s.stage]}</span>
          </div>
          <ol className="rungs">
            {RUNGS.map((r, k) => {
              const state = k < s.level ? "done" : k === s.level ? "now" : "later";
              return (
                <li key={r} className={`rung ${state}`}>
                  <i className="rung-dot" style={state === "done" ? { background: STEP_COLOR[k], borderColor: STEP_COLOR[k] } : undefined} />
                  <span className="rung-text">
                    <b>{STAGE_LABEL[r]}</b>
                    <span className="small muted">{r === "aprendida" && given ? "Ya la sabías: te salió bien y a tiempo al medirla" : keepTogether(STAGE_RULE[r])}</span>
                    {state === "now" && s.next && <span className="rung-next small">{keepTogether(s.next)}</span>}
                    {state === "now" && r === "fijada" && (
                      <span className="rung-days" aria-label={`${s.okDays} de ${FIX_DAYS} días`}>
                        {Array.from({ length: FIX_DAYS }, (_, d) => <i key={d} className={d < s.okDays ? "on" : ""} />)}
                      </span>
                    )}
                  </span>
                </li>
              );
            })}
          </ol>
          <p className="small muted">{when}</p>
        </div>

        {confuses.length > 0 && (
          <div className="confuses">
            <span className="eyebrow">Se confunde con</span>
            <div className="chips">
              {confuses.map((c) => (
                <button key={c.id} className="chip" onClick={() => onOpen(c.id)}>
                  <b className="num">{c.icon}</b>{c.title}
                </button>
              ))}
            </div>
            <span className="small muted">En Hoy a veces aparecen juntas: lo que se entrena es elegir bien.</span>
          </div>
        )}

        {lesson.id === "cotas" && (
          <button className="cb-link" onClick={onCalibra}>
            <span><b>Juego de calibración</b><small>Pon tus propias cotas a datos que no sabes</small></span>
            <IconChevron />
          </button>
        )}
        {["comp", "lista", "izq"].includes(lesson.id) && (
          <button className="cb-link" onClick={onBoleta}>
            <span><b>La boleta</b><small>Úsala sumando varios montos de cabeza</small></span>
            <IconChevron />
          </button>
        )}
      </div>

      <div className="lesson-foot tech-foot">
        {learned ? (
          <>
            {forgotten
              ? <button className="btn block" onClick={() => onLesson(lesson.id)}>Refrescar · {shortMinutes(lesson.minutes)} min</button>
              : <button className="btn block" onClick={() => onReview(lesson.id)}>Repasar ahora</button>}
            <div className="row" style={{ gap: 10 }}>
              {forgotten
                ? <button className="btn ghost" style={{ flex: 1 }} onClick={() => onReview(lesson.id)}>Repasar</button>
                : <button className="btn ghost" style={{ flex: 1 }} onClick={() => onLesson(lesson.id)}>Ver la lección</button>}
              {Visual && <button className="btn line" style={{ flex: 1 }} onClick={() => setWhy(true)}>Por qué funciona</button>}
            </div>
          </>
        ) : (
          <>
            <button className="btn block" onClick={() => onLesson(lesson.id)}>{short ? `Lección corta · ${shortMinutes(lesson.minutes)} min` : `Aprender · ${lesson.minutes} min`}</button>
            {Visual && <button className="btn block line" onClick={() => setWhy(true)}>Por qué funciona</button>}
          </>
        )}
      </div>

      {why && whyStep && Visual && (
        <>
          <div className="sheet-bg" onClick={() => setWhy(false)} />
          <div className="sheet why-sheet" role="dialog" aria-label={whyStep.title}>
            <i className="grab" />
            <span className="eyebrow">{lesson.title}</span>
            <h3 className="card-title">{whyStep.title}</h3>
            <div className="visual"><Visual /></div>
            <p className="small muted">{whyStep.body}</p>
            <button className="btn block" onClick={() => setWhy(false)}>Volver</button>
          </div>
        </>
      )}
    </div>
  );
}
