// Papel rápido (hito 3b·2): cuándo conviene, el protocolo de la hoja y la vuelta de 8 cuentas largas.
import { PAPER_KINDS, PAPER_PROTOCOL, PAPER_ROUND, PAPER_WHEN, paperMedian } from "../core/papel";
import { clock } from "../core/casos";
import type { Progress } from "../core/storage";
import { IconClose } from "../ui/icons";

interface Props {
  progress: Progress;
  onStart: () => void;
  onExit: () => void;
}

export function PaperIntro({ progress, onStart, onExit }: Props) {
  return (
    <div className="drill">
      <div className="drill-top">
        <button className="close" onClick={onExit} aria-label="Salir"><IconClose /></button>
        <span className="eyebrow" style={{ flex: 1, textAlign: "center" }}>Papel rápido</span>
        <span className="drill-count num">{PAPER_ROUND}</span>
      </div>
      <div className="lesson-body paper-intro">
        <h2 className="title-xl" style={{ fontSize: 30 }}>El papel también se entrena</h2>
        <p className="muted">No es trampa: en un caso con tabla o con 5 pasos, la hoja bien usada es más rápida y no pierde ceros. Se teclea solo el resultado.</p>

        <div className="paper-sheet" aria-hidden="true">
          <div className="paper-col">
            <small>Estructura</small>
            <span>ventas = locales × cafés × precio</span>
            <span className="ring">30 millones al día</span>
            <span>año = día × 365</span>
          </div>
          <div className="paper-col calc">
            <small>Cuentas</small>
            <span className="num">40 × 300 = 12.000</span>
            <span className="num">12.000 × 2.500</span>
            <span className="num ring">= 30 millones</span>
            <span className="num">30 × 365 ≈ 11.000</span>
          </div>
        </div>

        <span className="eyebrow">Cuándo conviene</span>
        <div className="paper-when">{PAPER_WHEN.map((w) => <span key={w} className="pill">{w}</span>)}</div>

        <span className="eyebrow">El protocolo de la hoja</span>
        <ol className="case-plan">
          {PAPER_PROTOCOL.map((s, k) => (
            <li key={k}><span className="num">{k + 1}</span><span><b>{s.title}</b><small>{s.body}</small></span></li>
          ))}
        </ol>

        <span className="eyebrow">La vuelta · metas propias</span>
        <div className="case-list">
          {PAPER_KINDS.map((k) => {
            const med = paperMedian(progress.log, k.id);
            return (
              <div key={k.id} className="case-row" style={{ cursor: "default" }}>
                <span className="case-icon num" aria-hidden="true">{k.id === "mult" ? "×" : k.id === "col" ? "Σ" : "÷"}</span>
                <span className="node-text">
                  <b>{k.title}</b>
                  <span className="small muted">meta {clock(k.goalMs)}{med !== null ? ` · tu mediana ${clock(med)}` : ""}</span>
                </span>
                {med !== null && med <= k.goalMs ? <span className="pill accent">Bajo la meta</span> : <span />}
              </div>
            );
          })}
        </div>
        <p className="small muted">Estos tiempos van aparte: no se mezclan con los de cabeza ni cambian tus repasos.</p>
      </div>
      <div className="lesson-foot" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <button className="btn block" onClick={onStart}>Empezar · {PAPER_ROUND} cuentas</button>
        <a className="btn block ghost" href="./hoja.html" target="_blank" rel="noopener">Imprimir la hoja de dos columnas</a>
      </div>
    </div>
  );
}
