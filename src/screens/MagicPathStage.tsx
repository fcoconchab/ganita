import { useEffect, useRef, useState } from "react";
import { BASE, PATH_MAX_MISS, STARTS, moveTo, stepTo } from "../core/magico";
import { haptic } from "../ui/haptics";
import { IconClose } from "../ui/icons";
import { MagicGrid, MagicPath } from "../ui/MagicGrid";
import { sfx } from "../ui/sound";

interface Props {
  /** terminó la vuelta sin ayuda */
  onDone: (r: { miss: number; ms: number }) => void;
  onRehearse: () => void;
  onExit: () => void;
}

const LAPS = [
  { name: "Con todo a la vista", text: "Toca del 1 al 16. Fíjate en el paso: cada color es caballo, diagonal, caballo." },
  { name: "Solo las partidas", text: "Ahora se ven el 1, el 5, el 9 y el 13. El resto sale del paso." },
  { name: "Sin ayuda", text: "La grilla vacía, como en el show. Si dudas dos veces, te la muestro." },
];

/** Cómo se dice el paso hacia `b`: "Caballo: 1 abajo, 2 a la izquierda". */
function moveText(b: number): string {
  const m = moveTo(b);
  if (m === "parte") return b === 1 ? "Parte el primer color" : "Parte un color nuevo";
  const s = stepTo(b);
  const v = `${Math.abs(s.dr)} ${s.dr > 0 ? "abajo" : "arriba"}`, h = `${Math.abs(s.dc)} a la ${s.dc > 0 ? "derecha" : "izquierda"}`;
  return m === "caballo" ? `Caballo: ${v}, ${h}` : `Diagonal: ${v}, ${h}${s.wrap ? ", y entra por el otro borde" : ""}`;
}

/** El recorrido del cuadrado mágico en 3 vueltas: todo a la vista, solo las partidas y sin ayuda. */
export function MagicPathStage({ onDone, onRehearse, onExit }: Props) {
  const [lap, setLap] = useState(0);
  const [open, setOpen] = useState(false); // false = la pantalla que presenta la vuelta
  const [at, setAt] = useState(1); // número que toca
  const [miss, setMiss] = useState(0);
  const [tries, setTries] = useState(0); // errores en este número
  const [shake, setShake] = useState<number | null>(null);
  const [end, setEnd] = useState(false);
  const t0 = useRef(0);

  useEffect(() => {
    if (shake === null) return;
    const t = setTimeout(() => setShake(null), 380);
    return () => clearTimeout(t);
  }, [shake]);

  const begin = () => { setAt(1); setMiss(0); setTries(0); setEnd(false); setOpen(true); t0.current = performance.now(); };

  const tap = (k: number) => {
    if (at > 16 || BASE[k] < at) return;
    if (BASE[k] !== at) {
      setShake(k);
      if (tries === 0) setMiss((m) => m + 1);
      setTries((t) => t + 1);
      sfx.bad();
      haptic("bad");
      return;
    }
    sfx.ok(((at - 1) % 4) * 2 + 1);
    haptic("tap");
    setTries(0);
    setAt(at + 1);
    if (at === 16) {
      if (lap === 2) onDone({ miss, ms: Math.round(performance.now() - t0.current) });
      setTimeout(() => {
        sfx.milestone();
        if (lap < 2) { setLap(lap + 1); setOpen(false); } else setEnd(true);
      }, 700);
    }
  };

  const ghostOn = (b: number) => lap === 0 || (lap === 1 && (STARTS as readonly number[]).includes(b)) || (b === at && tries >= 2);
  const good = miss <= PATH_MAX_MISS;

  return (
    <div className="show-stage mg-stage phase-pick">
      <div className="spot" aria-hidden="true" />
      <div className="drill-top">
        <button className="close" onClick={onExit} aria-label="Salir"><IconClose /></button>
        <span className="stage-label">El recorrido</span>
        <span className="mg-laps" aria-label={`Vuelta ${lap + 1} de 3`}>{LAPS.map((_, k) => <i key={k} className={k < lap || end ? "on" : k === lap ? "now" : ""} />)}</span>
      </div>

      {!open ? (
        <div className="stage-body" key={`lap${lap}`}>
          <MagicGrid
            tint={lap < 2} className="mg-is-mid" label="El recorrido del 1 al 16"
            cells={BASE.map((b) => ({ ghost: undefined, v: lap === 0 || (lap === 1 && (STARTS as readonly number[]).includes(b)) ? b : "" }))}
          >
            {lap === 0 && <MagicPath to={16} draw delay={0.3} />}
          </MagicGrid>
          <span className="pill accent">Vuelta {lap + 1} de 3</span>
          <h1 className="stage-title">{LAPS[lap].name}</h1>
          <p className="muted stage-text">{LAPS[lap].text}</p>
          <div className="stage-foot"><button className="btn block" onClick={begin}>Empezar</button></div>
        </div>
      ) : end ? (
        <div className="stage-body" key="end">
          <MagicGrid tint className="mg-is-mid mg-is-solid" cells={BASE.map((b) => ({ v: b }))} label="El recorrido completo"><MagicPath to={16} draw /></MagicGrid>
          <span className={`pill ${good ? "good" : "accent"}`}>{16 - miss} de 16 a la primera</span>
          <h1 className="stage-title">{good ? "Ya es tuyo" : "Casi: una vuelta más"}</h1>
          <p className="muted stage-text">{good ? "Con este recorrido armas el cuadrado de cualquier número. Ahora ensáyalo entero, con reloj." : "Los que cuestan son casi siempre las diagonales que se salen por el borde."}</p>
          <div className="stage-foot">
            {good
              ? <><button className="btn block" onClick={onRehearse}>Ensayar el cuadrado</button><button className="btn block ghost" onClick={begin}>Otra vuelta sin ayuda</button></>
              : <><button className="btn block" onClick={begin}>Otra vuelta sin ayuda</button><button className="btn block ghost" onClick={() => { setLap(1); setOpen(false); }}>Volver a las partidas</button></>}
          </div>
        </div>
      ) : (
        <div className="stage-body mg-walk" key={`walk${lap}`}>
          <div className="mg-next">
            <small>Toca el</small>
            <b key={at} className="num">{Math.min(at, 16)}</b>
          </div>
          <MagicGrid
            onTap={tap} tint={lap < 2} label="Toca las casillas en orden"
            cells={BASE.map((b, k) => ({
              v: b < at ? b : undefined,
              ghost: b >= at && ghostOn(b) ? b : undefined,
              cls: [b === at && (lap === 0 || tries >= 2) ? "mg-is-next" : "", shake === k ? "mg-is-shake" : "", b === at - 1 ? "mg-is-just" : "", lap === 2 && b < at ? "mg-is-own" : ""].filter(Boolean).join(" "),
            }))}
          >
            <MagicPath to={at - 1} />
          </MagicGrid>
          <p className="mg-move" key={`m${at}`}>{at > 16 ? "Vuelta completa" : lap < 2 || tries >= 2 ? moveText(at) : miss ? `${miss} ${miss === 1 ? "error" : "errores"}` : " "}</p>
        </div>
      )}
    </div>
  );
}
