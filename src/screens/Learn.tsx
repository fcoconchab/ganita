import { useState } from "react";
import catalog from "../content/techniques.json";
import { LESSONS } from "../content/lessons";
import type { Lesson } from "../content/lessons/types";
import { GOALS, META, MUNDO, OPS, TRAMOS, TREES, tramoLabel, type Goal, type OpId } from "../content/learn";
import { STAGE_LABEL, daysUntilDue, lessonLadder, lessonPacing, type LadderState } from "../core/ladder";
import { tierProgress } from "../core/session";
import { skillKey } from "../core/daily";
import type { Progress } from "../core/storage";
import { IconChevron } from "../ui/icons";
import { Ring, STEP_COLOR } from "../ui/Ring";
import { CatalogMap } from "./CatalogMap";
import { CASES, bestCaseMs, casePassed, clock } from "../core/casos";

interface Props {
  progress: Progress;
  now: number;
  onLesson: (id: string) => void;
  onTechnique: (id: string) => void;
  onArsenal: () => void;
  onShows: () => void;
  onMundo: () => void;
  onCase: (id: string) => void;
  onPaper: () => void;
}

type Lens = "ruta" | "herramientas" | "mapa";

/** Estado corto bajo el nombre: "Fijada · repaso en 3 días". */
export function stageLine(p: Progress, l: Lesson, s: LadderState, now: number) {
  if (s.stage === "nueva") return `${l.minutes} min · ${l.subtitle}`;
  const d = daysUntilDue(p.items[skillKey(l.id)], now);
  const when = s.fading ? "toca repasarla" : d === 0 ? "repaso hoy" : d === 1 ? "repaso mañana" : `repaso en ${d} días`;
  return `${STAGE_LABEL[s.stage]} · ${when}`;
}

export function Node({ l, p, now, current, onTap }: { l: Lesson; p: Progress; now: number; current: boolean; onTap: () => void }) {
  const s = lessonLadder(p, l, now);
  return (
    <button className={`node${s.stage === "nueva" ? " new" : ""}`} onClick={onTap}>
      <Ring level={s.level} icon={l.icon} fading={s.fading} current={current} />
      <span className="node-text">
        <b>{l.title}</b>
        {/* qué enseña: la frase entera (hasta 2 líneas); los minutos no se separan de su número */}
        <span className="node-what small muted">
          {l.subtitle}
          {s.stage === "nueva" && <span className="node-min"> · {l.minutes} min</span>}
        </span>
        {s.stage !== "nueva" && <span className="small node-stage">{stageLine(p, l, s, now)}</span>}
      </span>
      {current ? <span className="pill accent">Sigue</span> : <IconChevron />}
    </button>
  );
}

export function Learn({ progress, now, onLesson, onTechnique, onArsenal, onShows, onMundo, onCase, onPaper }: Props) {
  const [lens, setLens] = useState<Lens>("ruta");
  const [goal, setGoal] = useState<Goal | "todo">("todo");
  const [op, setOp] = useState<OpId>("mult");
  const pace = lessonPacing(progress, LESSONS, now);
  const next = pace.next;
  const fits = (l: Lesson) => goal === "todo" || META[l.id].goals.includes(goal);
  const learned = LESSONS.filter((l) => progress.lessons[l.id]).length;
  const tables = tierProgress(progress.items, "A1").share;

  return (
    <div className="screen">
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <span className="eyebrow">Caminos · {learned} de {LESSONS.length} aprendidas</span>
        <h1 className="title-xl">Aprender</h1>
      </div>

      <div className="lens" role="tablist">
        <button role="tab" aria-selected={lens === "ruta"} onClick={() => setLens("ruta")}>Ruta</button>
        <button role="tab" aria-selected={lens === "herramientas"} onClick={() => setLens("herramientas")}>Herramientas</button>
        <button role="tab" aria-selected={lens === "mapa"} onClick={() => setLens("mapa")}>Mapa</button>
      </div>

      {lens === "ruta" ? (
        <>
          <div className="seg" aria-label="Meta">
            {GOALS.map((g) => (
              <button key={g.id} aria-pressed={goal === g.id} onClick={() => setGoal(g.id)}>{g.label}</button>
            ))}
          </div>

          {next ? (
            <div className="card hero next-card">
              <span className="eyebrow">Sigue aquí · {tramoLabel(META[next.id])}</span>
              <div className="row">
                <Ring level={0} icon={next.icon} size={64} current />
                <span style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0 }}>
                  <b className="card-title" style={{ fontSize: 22 }}>{next.title}</b>
                  <span className="small muted">{next.subtitle} · {next.minutes} min</span>
                </span>
              </div>
              {pace.ready ? (
                <button className="btn block" onClick={() => onLesson(next.id)}>Seguir</button>
              ) : (
                <>
                  <p className="small muted">
                    Antes de sumar otra, fija {pace.fixing.slice(0, 2).map((l) => l.title).join(" y ")}
                    {pace.fixing.length > 2 ? ` y ${pace.fixing.length - 2} más` : ""}: lo nuevo de a uno es lo que no se olvida. Los repasos de Hoy se encargan.
                  </p>
                  <button className="btn block ghost" onClick={() => onLesson(next.id)}>Empezar igual</button>
                </>
              )}
            </div>
          ) : (
            <div className="card hero next-card">
              <span className="eyebrow">Ruta al día</span>
              <b className="card-title">Todas las técnicas disponibles están aprendidas</b>
              <p className="small muted">Ahora toca subirlas de peldaño en los repasos de Hoy. Las que vienen aparecen tenues abajo.</p>
            </div>
          )}

          {TRAMOS.map((t) => {
            const ls = LESSONS.filter((l) => META[l.id].tramo === t.n && fits(l));
            const soon = goal === "todo" ? t.soon : [];
            const showTables = t.n === 1 && goal !== "shows";
            if (!ls.length && !soon.length && !showTables) return null;
            const all = LESSONS.filter((l) => META[l.id].tramo === t.n);
            const done = all.filter((l) => progress.lessons[l.id]).length;
            const empty = all.length === 0;
            return (
              <section key={t.n} className={`tramo${empty ? " later" : ""}`}>
                <div className="tramo-head">
                  <span className="tramo-n num">{t.n}</span>
                  <span className="tramo-name">
                    <b>{t.title}</b>
                    <span className="small muted">{t.subtitle}</span>
                  </span>
                  {!empty && <span className="tramo-count num">{done}/{all.length}</span>}
                </div>
                <div className="nodes">
                  {showTables && (
                    <button className="node" onClick={onArsenal}>
                      <Ring level={Math.round(tables * 5)} icon="7×8" />
                      <span className="node-text">
                        <b>Tablas del 2 al 9</b>
                        <span className="small muted">Arsenal · {Math.round(tables * 100)}% consolidado</span>
                      </span>
                      <IconChevron />
                    </button>
                  )}
                  {ls.map((l) => (
                    <Node key={l.id} l={l} p={progress} now={now} current={next?.id === l.id} onTap={() => onTechnique(l.id)} />
                  ))}
                  {soon.map((s) => (
                    <div key={s.title} className="node soon">
                      <Ring level={0} icon={s.icon} locked />
                      <span className="node-text">
                        <b>{s.title}</b>
                        <span className="small muted">Próximamente</span>
                      </span>
                    </div>
                  ))}
                </div>
                {t.n === 6 && (goal === "todo" || goal === "entrevista" || goal === "finanzas") && (
                  <div className="case-list">
                    <span className="eyebrow">Mini casos · una cuenta de entrevista de punta a punta</span>
                    {CASES.map((c) => {
                      const best = bestCaseMs(progress.log, c.id);
                      const passed = casePassed(progress.log, c.id);
                      const after = LESSONS.find((l) => l.id === c.after);
                      const ready = !!progress.lessons[c.after];
                      return (
                        <button key={c.id} className={`case-row${passed ? " passed" : ""}`} onClick={() => onCase(c.id)}>
                          <span className="case-icon num" aria-hidden="true">{c.icon}</span>
                          <span className="node-text">
                            <b>{c.title}</b>
                            <span className="small muted">
                              {c.stepCount} pasos · meta {clock(c.goalMs)}
                              {best !== null ? ` · tu mejor ${clock(best)}` : !ready && after ? ` · mejor después de ${after.title}` : ""}
                            </span>
                          </span>
                          {passed ? <span className={`pill ${best !== null && best <= c.goalMs ? "accent" : "good"}`}>{best !== null && best <= c.goalMs ? "Bajo la meta" : "Aprobado"}</span> : <IconChevron />}
                        </button>
                      );
                    })}
                    <button className="case-row paper-row" onClick={onPaper}>
                      <span className="case-icon num" aria-hidden="true">✎</span>
                      <span className="node-text">
                        <b>Papel rápido</b>
                        <span className="small muted">El protocolo de la hoja y 8 cuentas largas, con metas propias</span>
                      </span>
                      <IconChevron />
                    </button>
                  </div>
                )}
              </section>
            );
          })}

          {(() => {
            const shows = LESSONS.filter((l) => META[l.id].tramo === 0 && fits(l));
            if (!shows.length) return null;
            return (
              <section className="tramo">
                <div className="tramo-head">
                  <span className="tramo-n shows">✦</span>
                  <span className="tramo-name">
                    <b>Shows</b>
                    <span className="small muted">Aparte de la ruta: para impresionar</span>
                  </span>
                  <button className="link small" onClick={onShows}>Ver shows</button>
                </div>
                <div className="nodes">
                  {shows.map((l) => (
                    <Node key={l.id} l={l} p={progress} now={now} current={next?.id === l.id} onTap={() => onTechnique(l.id)} />
                  ))}
                </div>
              </section>
            );
          })()}

          {(() => {
            const mundo = LESSONS.filter((l) => META[l.id].tramo === MUNDO && fits(l));
            if (!mundo.length) return null;
            return (
              <section className="tramo">
                <div className="tramo-head">
                  <span className="tramo-n shows">$</span>
                  <span className="tramo-name">
                    <b>Mundo real · Chile</b>
                    <span className="small muted">Aparte de la ruta: IVA, UF, dólar y tasas</span>
                  </span>
                  <button className="link small" onClick={onMundo}>Ver Mundo</button>
                </div>
                <div className="nodes">
                  {mundo.map((l) => (
                    <Node key={l.id} l={l} p={progress} now={now} current={next?.id === l.id} onTap={() => onTechnique(l.id)} />
                  ))}
                </div>
              </section>
            );
          })()}

          <button className="card map-link" onClick={(e) => { setLens("mapa"); e.currentTarget.closest(".screen")?.scrollTo({ top: 0 }); }}>
            <span className="eyebrow">El mapa completo</span>
            <div className="row between">
              <h3 style={{ fontSize: 20 }}>{catalog.techniques.length} técnicas, rama por rama</h3>
              <IconChevron />
            </div>
            <p className="small muted">{catalog.branches.length} ramas y 5 niveles: las que ya tienen lección y las que vienen, con su ejemplo.</p>
          </button>
        </>
      ) : lens === "mapa" ? (
        <CatalogMap progress={progress} now={now} onTechnique={onTechnique} onArsenal={onArsenal} />
      ) : (
        <>
          <div className="op-grid">
            {OPS.map((o) => (
              <button key={o.id} className="op-tile" aria-pressed={op === o.id} onClick={() => setOp(o.id)}>
                <b className="num">{o.icon}</b>
                <span>{o.label}</span>
              </button>
            ))}
          </div>

          <div className="card tree">
            <span className="eyebrow">{OPS.find((o) => o.id === op)!.label}</span>
            <h3 className="card-title" style={{ fontSize: 22 }}>¿Qué técnica uso?</h3>
            <p className="small muted">Pregúntate en orden: la primera que calza es la ruta más corta.</p>
            <ol className="tree-rows">
              {TREES[op].map((r, k) => {
                const l = r.lesson ? LESSONS.find((x) => x.id === r.lesson) : undefined;
                const s = l ? lessonLadder(progress, l, now) : null;
                const body = (
                  <>
                    <span className="tree-k num">{k + 1}</span>
                    <span className="tree-q">
                      <span className="tree-ask">{r.q}</span>
                      <span className="tree-to">
                        <b>{r.name ?? l?.title}</b>
                        <span className="num">{r.ex}</span>
                      </span>
                    </span>
                    <i className="tree-dot" style={{ background: s && s.level > 0 ? STEP_COLOR[s.level - 1] : "var(--line)" }} title={s ? STAGE_LABEL[s.stage] : "Próximamente"} />
                  </>
                );
                return (
                  <li key={k}>
                    {l ? <button className="tree-row" onClick={() => onTechnique(l.id)}>{body}</button> : <div className="tree-row soon">{body}</div>}
                  </li>
                );
              })}
            </ol>
          </div>

          <div className="legend ladder-legend">
            {(["aprendida", "fijada", "fluida", "automatica", "maquina"] as const).map((st, k) => (
              <span key={st}><i style={{ background: STEP_COLOR[k] }} />{STAGE_LABEL[st]}</span>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
