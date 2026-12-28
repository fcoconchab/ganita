import { ALL_TIERS, factsOfTier, isPowerTier, sup, type TierId } from "../core/facts";
import { RANK_LABEL, isFading } from "../core/mastery";
import { openPowerTiers, openTiers, tierProgress, unlockedPowerTiers, unlockedTiers } from "../core/session";
import type { Progress } from "../core/storage";
import { LESSON_OF_TIER } from "../content/learn";
import { LESSONS } from "../content/lessons";
import { FactGrid } from "../ui/FactGrid";
import { IconLock } from "../ui/icons";
import { useKept } from "../ui/kept";
import { Node } from "./Learn";

interface Props {
  progress: Progress;
  now: number;
  onPracticeTier: (tier: TierId) => void;
  onDiagnostic: (tier: TierId) => void;
  /** abre la ficha de la lección que enseña a calcular los hechos del nivel */
  onTechnique: (id: string) => void;
  /** tocar una celda abre la ficha del hecho */
  onFact: (id: string) => void;
}

export function Arsenal({ progress, now, onPracticeTier, onDiagnostic, onTechnique, onFact }: Props) {
  const chain = unlockedTiers(progress.items);
  // un nivel empezado no se vuelve a cerrar: si el anterior baja del 80%, solo se detiene lo nuevo
  const unlocked = [...openTiers(progress.items), ...openPowerTiers(progress.items)];
  const feeds = [...chain, ...unlockedPowerTiers(progress.items)];
  const [tier, setTier] = useKept<TierId>("arsenal.nivel", chain[chain.length - 1]);
  const t = ALL_TIERS.find((x) => x.id === tier)!;
  const open = unlocked.includes(tier);
  const tp = tierProgress(progress.items, tier);
  const prev = ALL_TIERS[ALL_TIERS.findIndex((x) => x.id === tier) - 1];
  const power = isPowerTier(tier);
  const late = factsOfTier(tier).filter((f) => isFading(progress.items[f.id], now)).length;
  const lessonId = LESSON_OF_TIER[tier];
  const lesson = lessonId ? LESSONS.find((l) => l.id === lessonId) : undefined;
  /** etiqueta del nivel: A1… o n³ y n⁵ para las potencias */
  const label = (id: TierId) => (isPowerTier(id) ? `n${sup(Number(id.slice(1)))}` : id);

  return (
    <div className="screen">
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <span className="eyebrow">Hechos que se recuerdan, no se calculan</span>
        <h1 className="title-xl">Arsenal</h1>
      </div>

      <div className="seg" role="tablist">
        {ALL_TIERS.map((x) => (
          <button key={x.id} className={isPowerTier(x.id) ? "pw" : undefined} aria-pressed={x.id === tier} onClick={() => setTier(x.id)} aria-label={x.name}>
            {label(x.id)} {!unlocked.includes(x.id) && <IconLock />}
          </button>
        ))}
      </div>

      <div className="card">
        <div className="row between">
          <h3 style={{ fontSize: 20 }}>{t.name}</h3>
          <span className="small muted">{tp.good}/{tp.total} consolidados</span>
        </div>
        <p className="small muted">{t.description} Meta: bajo {String(t.targetMs / 1000).replace(".", ",")} s. Un hecho se consolida con 3 aciertos seguidos bajo 3 s.</p>
        {power && <p className="small muted">Van aparte de los niveles A: no esperan al A4 y entran a tu sesión diaria desde que los practicas por primera vez.</p>}
        {lesson && (
          <div className="tier-lesson">
            <span className="eyebrow">Cómo se calculan</span>
            <Node l={lesson} p={progress} now={now} current={false} onTap={() => onTechnique(lesson.id)} />
          </div>
        )}
        <div className="meter two"><i style={{ width: `${tp.share * 100}%` }} /><i className="prov" style={{ width: `${tp.provShare * 100}%` }} /></div>
        {tp.provisional > 0 && (
          <p className="small muted">{tp.provisional} {tp.provisional === 1 ? "va" : "van"} en camino: se ven fluidos, pero falta repetirlos para confirmarlos.</p>
        )}
        <FactGrid tier={tier} items={progress.items} now={now} onPick={onFact} />
        {late > 0 && <p className="small muted">{late === 1 ? "1 está solo con borde: su repaso lleva más de 2 días de atraso. El color es cómo te salía y se llena" : `${late} están solo con borde: su repaso lleva más de 2 días de atraso. El color es cómo te salían y se llenan`} al responder.</p>}
        <p className="small muted">Toca un número para ver cómo se saca. Los colores cambian con Hoy, Practicar y Diagnóstico; los otros juegos no los mueven.</p>
        <div className="legend">
          {(["nuevo", "aprendiz", "fluido", "automatico", "maquina"] as const).map((r) => (
            <span key={r}><i style={{ background: `var(--r-${r})` }} />{RANK_LABEL[r]}</span>
          ))}
          <span><i className="prov-swatch" />En camino</span>
          <span><i className="late a" /><i className="late f" /><i className="late m" />Repaso atrasado</span>
        </div>
        {open && !feeds.includes(tier) && tp.fresh > 0 && (
          <p className="small muted">Sus repasos siguen en tu sesión. Los {tp.fresh} hechos que aún no ves esperan a que {power ? "los cubos vuelvan" : `el ${prev?.id} vuelva`} al 80%.</p>
        )}
        {open ? (
          <div className="row" style={{ gap: 8 }}>
            <button className="btn" style={{ flex: 1 }} onClick={() => onPracticeTier(tier)}>Practicar{power ? "" : ` ${tier}`}</button>
            <button className="btn line" onClick={() => onDiagnostic(tier)}>Diagnóstico</button>
          </div>
        ) : (
          <p className="small muted">Se abre con el 80% de {power ? "los cubos" : prev?.id} consolidado.</p>
        )}
      </div>
    </div>
  );
}
