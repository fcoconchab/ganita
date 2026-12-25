// Mapa: el catálogo completo dentro de Aprender, en una columna. Rama por rama, nivel por nivel.
// Las técnicas con lección abren su ficha; el resto abre una ficha de referencia.
import { useMemo, useState } from "react";
import catalogJson from "../content/techniques.json";
import { LESSONS } from "../content/lessons";
import type { Lesson } from "../content/lessons/types";
import { ARSENAL_OF, BRANCH_ICON, TAUGHT_IN } from "../content/learn";
import { LEVEL_NAME, catalogSections, exampleLines, levelCounts, type Catalog, type CatalogTechnique } from "../core/catalog";
import { tierOf } from "../core/facts";
import { tierProgress } from "../core/session";
import { lessonLadder } from "../core/ladder";
import type { Progress } from "../core/storage";
import { IconChevron } from "../ui/icons";
import { useKept } from "../ui/kept";
import { Ring } from "../ui/Ring";

const CATALOG = catalogJson as Catalog;
const LESSON_OF = new Map<string, Lesson>(LESSONS.map((l) => [l.techniqueId, l]));
/** La lección de otra técnica donde ya se aprende esta. */
const insideOf = (id: string): Lesson | undefined => { const x = TAUGHT_IN[id]; return x && LESSONS.find((l) => l.id === x.lesson); };

interface Props {
  progress: Progress;
  now: number;
  onTechnique: (lessonId: string) => void;
  onArsenal: () => void;
}

export function CatalogMap({ progress, now, onTechnique, onArsenal }: Props) {
  const [query, setQuery] = useKept("mapa.q", "");
  const [level, setLevel] = useKept<number | null>("mapa.nivel", null);
  const [open, setOpen] = useKept<Set<string>>("mapa.ramas", new Set());
  const [ref, setRef] = useState<CatalogTechnique | null>(null);

  const sections = useMemo(() => catalogSections(CATALOG, (id) => LESSON_OF.has(id), { query, level }), [query, level]);
  const counts = useMemo(() => levelCounts(CATALOG), []);
  const filtering = query.trim() !== "" || level !== null;
  const found = sections.reduce((n, s) => n + s.items.length, 0);

  const total = CATALOG.techniques.length;
  const withLesson = LESSON_OF.size;
  const learned = LESSONS.filter((l) => progress.lessons[l.id]).length;
  const elsewhere = new Set([...Object.keys(TAUGHT_IN), ...Object.keys(ARSENAL_OF)].filter((id) => !LESSON_OF.has(id))).size;

  const toggle = (code: string) => {
    const n = new Set(open);
    if (n.has(code)) n.delete(code);
    else n.add(code);
    setOpen(n);
  };

  const tap = (t: CatalogTechnique) => {
    const l = LESSON_OF.get(t.id);
    if (l) onTechnique(l.id);
    else setRef(t);
  };

  return (
    <>
      <div className="card map-summary">
        <span className="eyebrow">El mapa completo</span>
        <div className="row between" style={{ alignItems: "baseline" }}>
          <span className="map-total"><b className="num">{total}</b> técnicas</span>
          <span className="small muted">{CATALOG.branches.length} ramas · 5 niveles</span>
        </div>
        <div className="map-bar" aria-hidden="true">
          <i className="m-learned" style={{ width: `${(learned / total) * 100}%` }} />
          <i className="m-lesson" style={{ width: `${((withLesson - learned) / total) * 100}%` }} />
          <i className="m-inside" style={{ width: `${(elsewhere / total) * 100}%` }} />
        </div>
        <div className="legend">
          <span><i className="m-learned" />{learned} aprendidas</span>
          <span><i className="m-lesson" />{withLesson - learned} con lección</span>
          <span><i className="m-inside" />{elsewhere} dentro de otra</span>
          <span><i className="m-ref" />{total - withLesson - elsewhere} para leer</span>
        </div>
      </div>

      <div className="map-tools">
        <label className="search">
          <span aria-hidden="true">⌕</span>
          <input
            type="search"
            inputMode="search"
            placeholder="Buscar: raíz, ×11, Benjamin, UF…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Buscar técnica"
          />
          {query && <button className="search-x" onClick={() => setQuery("")} aria-label="Borrar búsqueda">×</button>}
        </label>
        <div className="seg" aria-label="Nivel">
          <button aria-pressed={level === null} onClick={() => setLevel(null)}>Todos</button>
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} aria-pressed={level === n} onClick={() => setLevel(level === n ? null : n)}>
              N{n} <span className="num muted">{counts[n]}</span>
            </button>
          ))}
        </div>
        {level !== null && <p className="small muted map-level-note">N{level} · {LEVEL_NAME[level]}</p>}
      </div>

      {filtering && !found && (
        <div className="card empty-map">
          <b>Nada con "{query.trim()}"</b>
          <p className="small muted">Prueba con otra palabra o quita el filtro de nivel.</p>
        </div>
      )}

      <div className="ramas">
        {sections.map((s) => {
          const expanded = filtering || open.has(s.branch.code);
          const doneHere = s.items.filter((t) => {
            const l = LESSON_OF.get(t.id);
            return l && progress.lessons[l.id];
          }).length;
          return (
            <section key={s.branch.code} className={`rama${expanded ? " open" : ""}`}>
              <button className="rama-head" onClick={() => !filtering && toggle(s.branch.code)} aria-expanded={expanded}>
                <span className={`rama-icon num${[...(BRANCH_ICON[s.branch.code] ?? "")].length === 1 ? " one" : ""}`}>{BRANCH_ICON[s.branch.code] ?? s.branch.code}</span>
                <span className="rama-name">
                  <b>{s.branch.name}</b>
                  <span className="small muted">
                    {filtering ? `${s.items.length} de ${s.total}` : `${s.total} técnicas`}
                    {s.withLesson > 0 ? ` · ${s.withLesson} con lección` : ""}
                  </span>
                </span>
                <span className="rama-dots" aria-hidden="true">
                  {s.withLesson > 0 && <span className="num">{doneHere}/{s.withLesson}</span>}
                </span>
                {!filtering && <span className="rama-chev"><IconChevron /></span>}
              </button>
              {expanded && (
                <div className="rama-body">
                  {!filtering && <p className="small muted rama-desc">{s.branch.description}</p>}
                  {s.items.map((t, k) => {
                    const newLevel = k === 0 || s.items[k - 1].level !== t.level;
                    return (
                      <div key={t.id}>
                        {newLevel && (
                          <div className="lvl-divider">
                            <span className="num">N{t.level}</span> {LEVEL_NAME[t.level]}
                          </div>
                        )}
                        <TechRow t={t} progress={progress} now={now} onTap={() => tap(t)} />
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}
      </div>

      {ref && (
        <RefSheet
          t={ref}
          progress={progress}
          onClose={() => setRef(null)}
          onLesson={(id) => {
            setRef(null);
            onTechnique(id);
          }}
          onArsenal={() => {
            setRef(null);
            onArsenal();
          }}
        />
      )}
    </>
  );
}

function TechRow({ t, progress, now, onTap }: { t: CatalogTechnique; progress: Progress; now: number; onTap: () => void }) {
  const l = LESSON_OF.get(t.id);
  const tier = ARSENAL_OF[t.id];
  let lead;
  let tag: string | null = null;
  if (l) {
    const s = lessonLadder(progress, l, now);
    lead = <Ring level={s.level} icon={l.icon} size={44} fading={s.fading} />;
    tag = s.stage === "nueva" ? "Lección" : null;
  } else if (tier) {
    const share = tierProgress(progress.items, tier).share;
    lead = <Ring level={Math.round(share * 5)} icon={tier === "P3" ? "n³" : tier === "A4" ? "n²" : "7×8"} size={44} />;
    tag = "Arsenal";
  } else {
    lead = <span className="lvl-badge num">N{t.level}</span>;
    if (insideOf(t.id)) tag = "Incluida";
  }
  return (
    <button className={`tech-row${l || tier ? "" : " ref"}`} onClick={onTap}>
      {lead}
      <span className="tech-text">
        <b>
          {t.name}
          {t.show && <span className="star" title="Sirve como show"> ★</span>}
        </b>
        <span className="num tech-ex">{exampleLines(t.example)[0]}</span>
      </span>
      {tag ? <span className={`pill${tag === "Lección" ? " accent" : ""}`}>{tag}</span> : <IconChevron />}
    </button>
  );
}

function RefSheet({ t, progress, onClose, onLesson, onArsenal }: { t: CatalogTechnique; progress: Progress; onClose: () => void; onLesson: (id: string) => void; onArsenal: () => void }) {
  const branch = CATALOG.branches.find((b) => b.code === t.branch)!;
  const tier = ARSENAL_OF[t.id];
  const share = tier ? tierProgress(progress.items, tier).share : 0;
  const inside = insideOf(t.id);
  return (
    <>
      <div className="sheet-bg" onClick={onClose} />
      <div className="sheet ref-sheet" role="dialog" aria-label={t.name}>
        <div className="grab" />
        <span className="eyebrow">{branch.name} · N{t.level} {LEVEL_NAME[t.level]}</span>
        <h2 className="title-m">{t.name}</h2>
        <p className="ref-summary">{t.summary}</p>
        <div className="ref-ex">
          {exampleLines(t.example).map((line, k) => (
            <span key={k} className="num">{line}</span>
          ))}
        </div>
        <div className="ref-tags">
          <span className="pill">{t.kind}</span>
          {t.schools.map((s) => (
            <span key={s} className="pill">{s}</span>
          ))}
          {t.show && <span className="pill accent">★ Show</span>}
        </div>
        {t.note && <p className="small muted ref-note">{t.note}</p>}
        {tier ? (
          <>
            <p className="small muted">Se entrena como hechos en el Arsenal: {tierOf(tier).name}, {Math.round(share * 100)}% consolidado.</p>
            <button className="btn block" onClick={onArsenal}>Practicar en el Arsenal</button>
          </>
        ) : inside ? (
          <>
            <div className="ref-inside">
              <span className="num">{inside.icon}</span>
              <span><small>Se aprende en</small><b>{inside.title}</b><em>{TAUGHT_IN[t.id].note}</em></span>
            </div>
            <button className="btn block" onClick={() => onLesson(inside.id)}>Ir a la lección</button>
          </>
        ) : (
          <p className="small muted ref-status">Ficha para leer y probar a mano: el ejemplo está verificado. No tiene lección porque en la vida diaria casi no se usa de cabeza.</p>
        )}
        <button className="btn block ghost" onClick={onClose}>Cerrar</button>
      </div>
    </>
  );
}
