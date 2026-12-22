import { useState } from "react";
import { ALL_TIERS, FACT_BY_ID, factLabel, factStrategy, fmt, isPowerTier, sup, type TierId } from "../core/facts";
import { RANK_LABEL, median, rankOf } from "../core/mastery";
import { tierProgress, unlockedPowerTiers, unlockedTiers } from "../core/session";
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
}

const when = (due: number, now: number) => {
  const d = Math.round((due - now) / 86_400_000);
  if (d <= 0) return "hoy";
  if (d === 1) return "mañana";
  return `en ${d} días`;
};

export function Arsenal({ progress, now, onPracticeTier, onDiagnostic, onTechnique }: Props) {
  const chain = unlockedTiers(progress.items);
  const unlocked = [...chain, ...unlockedPowerTiers(progress.items)];
  const [tier, setTier] = useKept<TierId>("arsenal.nivel", chain[chain.length - 1]);
  const [pick, setPick] = useState<string | null>(null);
  const t = ALL_TIERS.find((x) => x.id === tier)!;
  const open = unlocked.includes(tier);
  const tp = tierProgress(progress.items, tier);
  const prev = ALL_TIERS[ALL_TIERS.findIndex((x) => x.id === tier) - 1];
  const power = isPowerTier(tier);
  const lessonId = LESSON_OF_TIER[tier];
  const lesson = lessonId ? LESSONS.find((l) => l.id === lessonId) : undefined;
  /** etiqueta del nivel: A1… o n³ y n⁵ para las potencias */
  const label = (id: TierId) => (isPowerTier(id) ? `n${sup(Number(id.slice(1)))}` : id);

  const f = pick ? FACT_BY_ID[pick] : null;
  const st = pick ? progress.items[pick] : undefined;
  const strat = f ? factStrategy(f) : null;
  const okMs = st?.history.filter((h) => h.ok).slice(-3).map((h) => h.ms) ?? [];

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
        <FactGrid tier={tier} items={progress.items} now={now} onPick={setPick} />
        <div className="legend">
          {(["nuevo", "aprendiz", "fluido", "automatico", "maquina"] as const).map((r) => (
            <span key={r}><i style={{ background: `var(--r-${r})` }} />{RANK_LABEL[r]}</span>
          ))}
          <span><i className="prov-swatch" />En camino</span>
          <span><i style={{ background: "var(--r-fluido)", opacity: 0.38 }} />Se está olvidando</span>
        </div>
        {open ? (
          <div className="row" style={{ gap: 8 }}>
            <button className="btn" style={{ flex: 1 }} onClick={() => onPracticeTier(tier)}>Practicar{power ? "" : ` ${tier}`}</button>
            <button className="btn line" onClick={() => onDiagnostic(tier)}>Diagnóstico</button>
          </div>
        ) : (
          <p className="small muted">Se abre con el 80% de {power ? "los cubos" : prev?.id} consolidado.</p>
        )}
      </div>

      {f && (
        <>
          <div className="sheet-bg" onClick={() => setPick(null)} />
          <div className="sheet" role="dialog" aria-label={factLabel(f)}>
            <span className="grab" />
            <div className="row between">
              <div className="num" style={{ fontSize: f.answer >= 10000 ? 38 : 44, fontWeight: 500 }}>{factLabel(f)} = {fmt(f.answer)}</div>
              <span className="pill">{RANK_LABEL[rankOf(st)]}</span>
            </div>
            <div className="stats3">
              <div className="stat"><b>{okMs.length ? (median(okMs) / 1000).toFixed(1).replace(".", ",") : "–"}</b><span>s, mediana</span></div>
              <div className="stat"><b>{st?.lapses ?? 0}</b><span>errores</span></div>
              <div className="stat"><b style={{ fontSize: 20 }}>{st?.history.length ? when(st.due, now) : "–"}</b><span>próximo repaso</span></div>
            </div>
            {strat && (
              <div className="reveal" style={{ maxWidth: "none" }}>
                <span className="eyebrow">Si no sale de memoria · {strat.name}</span>
                <div className="steps">{strat.steps.map((s, k) => <div key={k}>{s}</div>)}</div>
              </div>
            )}
            <button className="btn block ghost" onClick={() => setPick(null)}>Cerrar</button>
          </div>
        </>
      )}
    </div>
  );
}
