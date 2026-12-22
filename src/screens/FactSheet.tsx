import { FACT_BY_ID, factLabel, factStrategy, fmt } from "../core/facts";
import { daysUntilDue } from "../core/ladder";
import { FACT_DRILL, STRATEGY_WHY, factPicture, nearSiblings, type Picture } from "../core/respaldo";
import type { Progress } from "../core/storage";
import { LESSON_OF_BACKUP } from "../content/learn";
import { LESSONS } from "../content/lessons";
import { Replay, fade, useReplay } from "../content/lessons/kit";
import { IconBack, IconChevron } from "../ui/icons";
import { keepTogether } from "../ui/text";

/** Cómo salió la práctica corta de un hecho. */
export interface FactPractice {
  ok: number;
  total: number;
  /** mediana del hecho mismo, en ms (NaN si no salió ninguna) */
  ms: number;
}

interface Props {
  id: string;
  progress: Progress;
  now: number;
  /** cómo salió en la sesión de donde vienes */
  was: { ok: boolean; ms: number };
  practice?: FactPractice;
  onBack: () => void;
  onPractice: () => void;
  onTechnique: (id: string) => void;
}

const sec = (ms: number) => `${(ms / 1000).toFixed(1).replace(".", ",")} s`;

/** El respaldo dibujado: una casilla por unidad (o bloques lisos si son demasiadas). */
function PictureView({ p, label }: { p: Picture; label: string }) {
  const { go, replay, n } = useReplay(250);
  const u = Math.min(26, 300 / p.cols, 210 / p.rows);
  const pad = u * 0.12;
  const solid = p.cols * p.rows > 420;
  return (
    <div className="visual fact-visual">
      <svg key={n} viewBox={`-2 -2 ${p.cols * u + 4} ${p.rows * u + 4}`} style={{ width: p.cols * u + 4 }} className="area" role="img" aria-label={label}>
        {p.blocks.map((b, k) => {
          const at = k * 0.7;
          return (
            <g key={k}>
              {solid
                ? <rect x={b.x * u} y={b.y * u} width={b.w * u} height={b.h * u} rx={4} className={`cel ${b.tone}`} style={fade(go, at)} />
                : Array.from({ length: b.w * b.h }, (_, j) => {
                    const x = b.x + (j % b.w), y = b.y + Math.floor(j / b.w);
                    return <rect key={j} x={x * u + pad} y={y * u + pad} width={u - 2 * pad} height={u - 2 * pad} rx={u * 0.18} className={`cel ${b.tone}`} style={fade(go, at + ((x - b.x + y - b.y) / (b.w + b.h)) * 0.5)} />;
                  })}
            </g>
          );
        })}
      </svg>
      <div className="fact-legend">
        {p.legend.map((l, k) => <span key={k}><i className={l.tone} />{keepTogether(l.text)}</span>)}
      </div>
      <Replay onClick={replay} />
    </div>
  );
}

/** Ficha de un hecho desde "Para repasar": cómo se saca si no sale de memoria, por qué funciona y una práctica corta. */
export function FactSheet({ id, progress, now, was, practice, onBack, onPractice, onTechnique }: Props) {
  const f = FACT_BY_ID[id];
  const s = factStrategy(f);
  const picture = factPicture(f);
  const siblings = nearSiblings(f, 8);
  const lesson = LESSONS.find((l) => l.id === LESSON_OF_BACKUP[s.name]);
  const days = daysUntilDue(progress.items[id], now);
  const when = days === 0 ? "su repaso sigue siendo hoy" : days === 1 ? "su repaso sigue siendo mañana" : `su repaso sigue siendo en ${days} días`;

  return (
    <div className="drill">
      <div className="drill-top">
        <button className="close" onClick={onBack} aria-label="Volver al resumen"><IconBack /></button>
        <span className="eyebrow" style={{ flex: 1 }}>Si no sale de memoria</span>
        <span className={`pill${was.ok ? "" : " bad"}`}>{was.ok ? sec(was.ms) : "error"}</span>
      </div>

      <div className="lesson-body fact-sheet">
        <div className="fact-head">
          <span className="num">{factLabel(f)} = {fmt(f.answer)}</span>
          <h1 className="title-m">{s.name}</h1>
        </div>

        {practice && (
          <div className="fact-result" role="status">
            <b>{practice.ok} de {practice.total} bien</b>
            <span>{Number.isFinite(practice.ms) ? `${factLabel(f)} en ${sec(practice.ms)}${was.ok ? `, antes ${sec(was.ms)}` : ", antes con error"}` : `${factLabel(f)} todavía no sale: mira el dibujo y prueba otra vez`}</span>
          </div>
        )}

        {picture && <PictureView key={id} p={picture} label={`${factLabel(f)}: ${picture.legend.map((l) => l.text).join("; ")}`} />}

        <div className="reveal fact-steps">
          <div className="steps">{s.steps.map((x, k) => <div key={k}>{x}</div>)}</div>
          <p className="muted">{keepTogether(STRATEGY_WHY[s.name])}</p>
        </div>

        {siblings.length > 0 && (
          <div className="fact-sib">
            <span className="eyebrow">Con lo mismo sacas</span>
            <span className="num">{siblings.map((g) => <span key={g.id}>{factLabel(g)}</span>)}</span>
          </div>
        )}

        {lesson && (
          <button className="fact-lesson" onClick={() => onTechnique(lesson.id)}>
            <span><span className="eyebrow">Lección completa</span><b>{lesson.title}</b></span>
            <IconChevron />
          </button>
        )}
      </div>

      <div className="lesson-foot tech-foot">
        <button className="btn block" onClick={onPractice}>{practice ? "Practicar otra vez" : `Practicar un poco · ${FACT_DRILL} preguntas`}</button>
        {practice && <button className="btn block ghost" onClick={onBack}>Volver al resumen</button>}
        <p className="small muted fact-note">Es práctica extra: {when}.</p>
      </div>
    </div>
  );
}
