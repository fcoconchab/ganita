import catalog from "../content/techniques.json";
import { LESSONS } from "../content/lessons";
import { PATH_LABEL } from "../content/lessons/types";
import type { Progress } from "../core/storage";
import { IconChevron, IconLock } from "../ui/icons";

interface Props {
  progress: Progress;
  onLesson: (id: string) => void;
}

/** Próximas lecciones (Fase 1). Se muestran bloqueadas hasta que existan. */
const SOON: { icon: string; title: string; path: string }[] = [
  { icon: "÷", title: "División corta y por factores", path: "Núcleo" },
  { icon: "⅛", title: "Fracción ↔ %", path: "Banquero" },
  { icon: "%", title: "Bloques de 10%, 5% y 1%", path: "Banquero" },
  { icon: "Δ%", title: "Variación porcentual", path: "Banquero" },
  { icon: "10⁶", title: "Ceros y magnitudes", path: "Banquero" },
  { icon: "≡", title: "Base cercana (Nikhilam)", path: "Védico" },
  { icon: "a²", title: "Diferencia de cuadrados", path: "Védico" },
];

export function Learn({ progress, onLesson }: Props) {
  return (
    <div className="screen">
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <span className="eyebrow">Caminos</span>
        <h1 className="title-xl">Aprender</h1>
        <p className="muted">Cada técnica en 6 pasos: el truco, por qué funciona, la regla, práctica guiada, práctica libre y el jefe.</p>
      </div>

      <div className="path-head">
        <span className="eyebrow">Disponible</span>
      </div>
      {LESSONS.map((l) => {
        const done = progress.lessons[l.id];
        const boss = l.steps.find((s) => s.type === "boss");
        return (
          <button key={l.id} className="card lesson-card" onClick={() => onLesson(l.id)}>
            <span className="lesson-icon">{l.icon}</span>
            <span style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <span className="eyebrow">{PATH_LABEL[l.path]} · {l.minutes} min</span>
              <b style={{ fontFamily: "var(--display)", fontSize: 19, fontWeight: 600 }}>{l.title}</b>
              <span className="small muted">{done ? `Dominada · jefe ${done.bestBoss}/${boss && "count" in boss ? boss.count : 10}` : l.subtitle}</span>
            </span>
            {done ? <span className="pill good">Hecha</span> : <IconChevron />}
          </button>
        );
      })}

      <div className="path-head" style={{ marginTop: 6 }}>
        <span className="eyebrow">Próximamente · Fase 1</span>
      </div>
      <div className="card" style={{ gap: 4, padding: "8px 18px" }}>
        {SOON.map((s) => (
          <div key={s.title} className="lesson-card locked" style={{ padding: "10px 0", borderBottom: "1px solid var(--line)" }}>
            <span className="lesson-icon" style={{ width: 44, height: 44, fontSize: 18 }}>{s.icon}</span>
            <span style={{ display: "flex", flexDirection: "column" }}>
              <span className="eyebrow" style={{ fontSize: 11 }}>{s.path}</span>
              <span style={{ fontWeight: 650 }}>{s.title}</span>
            </span>
            <IconLock />
          </div>
        ))}
      </div>

      <a className="card" href="./atlas.html" target="_blank" rel="noopener" style={{ textDecoration: "none", color: "inherit" }}>
        <span className="eyebrow">El mapa completo</span>
        <div className="row between">
          <h3 style={{ fontSize: 20 }}>Atlas: {catalog.techniques.length} técnicas</h3>
          <IconChevron />
        </div>
        <p className="small muted">{catalog.branches.length} ramas, 5 niveles. Todo lo que la app va a enseñar.</p>
      </a>
    </div>
  );
}
