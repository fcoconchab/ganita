import { type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { checkSquare, countWays, randomMagic, shownPatterns, squareOf, squareSteps, sumOf, validMagic, type Check } from "../core/magico";
import { resumeClock } from "../core/sesion";
import { rng } from "../core/session";
import { MAGIC_SHOW } from "../core/shows";
import { haptic } from "../ui/haptics";
import { IconClose } from "../ui/icons";
import { Keypad } from "../ui/Keypad";
import { MagicGrid } from "../ui/MagicGrid";
import { sfx } from "../ui/sound";
import { useWakeLock } from "./ShowStage";

export interface MagicResult {
  n: number;
  ok: boolean;
  ms: number;
}

interface Props {
  /** con público, o ensayo con reloj y un número al azar */
  mode: "vivo" | "ensayo";
  /** el primer intento de cada cuadrado del ensayo, para el récord */
  onResult?: (r: MagicResult) => void;
  onPath: () => void;
  onExit: () => void;
}

/**
 * El cuadrado mágico:
 * 1. intro: qué va a pasar (en el ensayo, el número sale al tocar el botón).
 * 2. pick: el número del público.
 * 3. build: se llena la grilla. Tocar una casilla vacía escribe el número que sigue; si no es ese, se escribe encima.
 *    paper: el número gigante, para armarlo en papel.
 * 4. reveal: se encienden todas las líneas. Si algo no suma, vuelve a build con las líneas malas marcadas.
 */
type Phase = "intro" | "pick" | "build" | "paper" | "reveal";

const sec = (ms: number) => (ms / 1000).toFixed(1).replace(".", ",");
const EMPTY: (number | null)[] = Array(16).fill(null);

/** Las líneas se encienden una tras otra. Tocar un grupo lo repite; tocar la grilla pasa a la siguiente. */
function Reveal({ values, n, how, children }: { values: number[]; n: number; how?: ReactNode; children?: ReactNode }) {
  const groups = useMemo(() => shownPatterns(values, n), [values, n]);
  const all = useMemo(() => groups.flatMap((g) => g.patterns.map((p) => ({ ...p, group: g.id }))), [groups]);
  const ways = useMemo(() => countWays(values, n), [values, n]);
  const [group, setGroup] = useState<string | null>(null); // null = todas, en orden
  const [i, setI] = useState(-1);
  const [done, setDone] = useState(false);
  const list = group ? all.filter((p) => p.group === group) : all;

  useEffect(() => {
    // la primera pasada termina sola; un grupo elegido se queda dando vueltas
    if (i >= list.length && !group) { setDone(true); return; }
    const t = setTimeout(() => setI((x) => (group ? (x + 1) % list.length : x + 1)), i < 0 ? 700 : group ? 950 : i < 4 ? 620 : 420);
    return () => clearTimeout(t);
  }, [i, group, list.length]);

  const now = i >= 0 && i < list.length ? list[i] : null;
  useEffect(() => { if (now && !group) sfx.ok(1 + (i % 8)); }, [now, group, i]);

  const choose = (id: string) => { setDone(true); setGroup((g) => (g === id ? null : id)); setI(group === id ? all.length : 0); haptic("tap"); };

  return (
    <>
      <div className="mg-head">
        <span className="stage-kicker">Todo suma</span>
        <div className="mg-total num"><span className="burst" aria-hidden="true" />{n}</div>
      </div>
      <button className="mg-tapgrid" onClick={() => { if (list.length) setI((x) => (x + 1 >= list.length ? (group ? 0 : list.length) : x + 1)); }} aria-label="Ver la línea siguiente">
        <MagicGrid tint={!now} className="mg-is-big" cells={values.map((v, k) => ({ v, cls: now ? (now.cells.includes(k) ? "mg-is-win" : "mg-is-dim") : "" }))} label={`Cuadrado que suma ${n}`} />
      </button>
      {how ?? <>
      <div className="mg-sum num">
        {now
          ? <><small>{now.name}</small><span>{now.cells.map((c) => values[c]).join(" + ")} = <b>{sumOf(values, now.cells)}</b></span></>
          : <><small>{done ? "eligiendo 4 casillas cualquiera" : " "}</small><span>{done ? <><b>{ways}</b> formas de sumar {n}</> : " "}</span></>}
      </div>
      <div className="mg-groups" role="group" aria-label="Qué líneas ver">
        {groups.map((g) => (
          <button key={g.id} className="mg-chip" aria-pressed={group ? group === g.id : now?.group === g.id} onClick={() => choose(g.id)}>{g.label}</button>
        ))}
      </div>
      </>}
      {children}
    </>
  );
}

export function MagicStage({ mode, onResult, onPath, onExit }: Props) {
  useWakeLock();
  const solo = mode === "ensayo";
  const [phase, setPhase] = useState<Phase>("intro");
  const [input, setInput] = useState("");
  const [n, setN] = useState(0);
  const [cells, setCells] = useState<(number | null)[]>(EMPTY);
  const [sel, setSel] = useState<number | null>(null);
  const [check, setCheck] = useState<Check | null>(null);
  const [ms, setMs] = useState(0);
  const [how, setHow] = useState(false);
  const [round, setRound] = useState(0);
  const fresh = useRef(true); // la próxima cifra reemplaza lo que hay en la casilla
  const t0 = useRef(0);
  const tried = useRef(false); // ya hubo un intento con este número: corregir no mejora el récord
  const [clock, setClock] = useState(0);

  // bloquear el teléfono o cambiar de app detiene el reloj
  useEffect(() => {
    let hiddenAt: number | null = null;
    const onVis = () => {
      if (document.visibilityState === "hidden") hiddenAt = performance.now();
      else if (hiddenAt !== null) { t0.current = resumeClock(t0.current, hiddenAt, performance.now()); hiddenAt = null; }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);
  useEffect(() => {
    if (phase !== "build" || !solo || tried.current) return;
    const id = setInterval(() => setClock(performance.now() - t0.current), 100);
    return () => clearInterval(id);
  }, [phase, solo, round]);

  const start = (x: number, to: "build" | "paper") => {
    setN(x);
    setInput("");
    setCells(EMPTY);
    setSel(null);
    setCheck(null);
    setHow(false);
    setClock(0);
    fresh.current = true;
    tried.current = false;
    t0.current = performance.now();
    setPhase(to);
    sfx.ok(3);
    haptic("ok");
  };

  const full = cells.every((c) => c !== null);

  const tap = (k: number) => {
    haptic("tap");
    sfx.tap();
    fresh.current = true;
    if (check) setCheck({ ...check, suspects: [] });
    if (cells[k] === null) {
      const last = sel === null ? null : cells[sel];
      if (last !== null && last + 1 <= 999) setCells((c) => c.map((v, j) => (j === k ? last + 1 : v)));
    }
    setSel(k);
  };

  const onDigit = useCallback((d: string) => {
    if (phase === "pick") { setInput((v) => (v.length >= 3 || (v === "" && d === "0") ? v : v + d)); return; }
    if (sel === null) { haptic("bad"); return; }
    const again = fresh.current;
    fresh.current = false;
    setCells((c) => c.map((v, j) => {
      if (j !== sel) return v;
      const s = again || v === null ? d : `${v}${d}`;
      return s === "0" ? null : s.length > 3 ? v : Number(s);
    }));
  }, [phase, sel]);

  const onDelete = useCallback(() => {
    if (phase === "pick") { setInput((v) => v.slice(0, -1)); return; }
    if (sel === null) return;
    const clear = fresh.current;
    fresh.current = false;
    setCells((c) => c.map((v, j) => (j !== sel || v === null ? v : clear || v < 10 ? null : Math.floor(v / 10))));
  }, [phase, sel]);

  const finish = () => {
    if (!full) return;
    const values = cells as number[];
    const c = checkSquare(values, n);
    const t = Math.round(performance.now() - t0.current);
    if (!tried.current) {
      setMs(t);
      onResult?.({ n, ok: c.ok, ms: t });
    }
    if (c.ok) {
      setCheck(null);
      setSel(null);
      setPhase("reveal");
      sfx.milestone();
      haptic("ok");
    } else {
      setCheck(c);
      setSel(null);
      sfx.bad();
      haptic("bad");
    }
    if (!c.ok) tried.current = true;
  };

  const again = () => { setRound((r) => r + 1); setPhase(solo ? "intro" : "pick"); };
  const typed = Number(input);
  const okPick = validMagic(typed);
  const filled = cells.filter((c) => c !== null).length;
  const clean = !tried.current;

  return (
    <div className={`show-stage mg-stage phase-${phase}`}>
      <div className="spot" aria-hidden="true" />
      <div className="drill-top">
        <button className="close" onClick={onExit} aria-label="Salir"><IconClose /></button>
        <span className="stage-label">{MAGIC_SHOW.title} · {solo ? "ensayo" : "en vivo"}</span>
        <span style={{ width: 36 }} />
      </div>

      {phase === "intro" && (
        <div className="stage-body" key={`intro${round}`}>
          <MagicGrid className="mg-is-mid" tint cells={squareOf(87).map((v) => ({ v: solo ? "" : v }))} label="Ejemplo: el cuadrado del 87" />
          <h1 className="stage-title">{solo ? "El cuadrado entero, con reloj" : "Pídele un número a alguien"}</h1>
          <p className="muted stage-text">
            {solo
              ? "Sale un número y parte el reloj. Llena la casilla donde partes; al tocar las siguientes, el teléfono sigue la cuenta."
              : "Del 34 al 999. Vas a llenar una grilla y todo va a sumar ese número, para donde lo mire."}
          </p>
          <div className="stage-foot">
            <button className="btn block" onClick={() => (solo ? start(randomMagic(rng(Date.now())), "build") : setPhase("pick"))}>{solo ? "Que salga el número" : "Ya me lo dijo"}</button>
            {solo && <button className="btn block line" onClick={onPath}>Repasar el recorrido</button>}
          </div>
        </div>
      )}

      {phase === "pick" && (
        <>
          <div className="stage-body tight" key={`pick${round}`}>
            <h1 className="stage-title">¿Qué número te dijo?</h1>
            <div className={`stage-pick num${input ? "" : " empty"}`}>{input || "··"}</div>
            <span className={`ds-msg${input.length >= 2 && !okPick ? " bad" : ""}`} role="status">{input.length >= 2 && !okPick ? "Tiene que ser 34 o más" : "Del 34 al 999"}</span>
            <button className="btn block" disabled={!okPick} onClick={() => start(typed, "build")}>Llenar la grilla acá</button>
            <div className="mg-links">
              <button className="link stage-random" disabled={!okPick} onClick={() => start(typed, "paper")}>Lo armo en papel</button>
              <button className="link stage-random" onClick={() => start(randomMagic(rng(Date.now())), "build")}>Uno al azar</button>
            </div>
          </div>
          <Keypad onDigit={onDigit} onDelete={onDelete} />
        </>
      )}

      {phase === "build" && (
        <>
          <div className="stage-body tight mg-build" key={`build${round}`}>
            <div className="mg-goal">
              <span><small>todo tiene que sumar</small><b className="num">{n}</b></span>
              {solo && clean && <span className="mg-clock num">{sec(clock)} s</span>}
            </div>
            <MagicGrid
              onTap={tap} label={`Grilla: ${filled} de 16 casillas`}
              cells={cells.map((v, k) => ({
                v: v ?? undefined,
                cls: [k === sel ? "mg-is-sel" : "", v !== null ? "mg-is-full" : "", check?.suspects.includes(k) ? "mg-is-wrong" : ""].filter(Boolean).join(" "),
                label: `Fila ${Math.floor(k / 4) + 1}, columna ${(k % 4) + 1}${v === null ? ", vacía" : `: ${v}`}`,
              }))}
            />
            <span className={`mg-msg${check ? " bad" : ""}`} role="status">
              {check
                ? check.off ? <>Todas suman {n + check.off}: revisa el salto de la casilla 13</> : <>{check.bad.slice(0, 2).map((b) => `${b.name} suma ${b.sum}`).join(" · ")}{check.bad.length > 2 ? ` · y ${check.bad.length - 2} más` : ""}</>
                : full ? "Toca Listo para que sume" : !solo ? `${filled} de 16` : sel === null ? "Toca la casilla donde partes" : filled < 2 ? "Las que sigan se cuentan solas" : `${filled} de 16`}
            </span>
          </div>
          <div className={full ? "mg-ready" : undefined}>
            <Keypad onDigit={onDigit} onDelete={onDelete} onSkip={full ? finish : undefined} skipLabel="Listo" />
          </div>
        </>
      )}

      {phase === "paper" && (
        <button className="stage-body stage-tap" key={`paper${round}`} onClick={() => { setMs(Math.round(performance.now() - t0.current)); setCells(squareOf(n)); setPhase("reveal"); sfx.milestone(); haptic("ok"); }} aria-label="Tocar cuando termines el cuadrado">
          <span className="stage-kicker">Todo tiene que sumar</span>
          <div className="stage-reveal num">{n}</div>
          <p className="muted stage-text">Ármalo en papel o en una pizarra, a la vista de todos.</p>
          <span className="stage-hint">Toca la pantalla cuando termines</span>
        </button>
      )}

      {phase === "reveal" && (
        <div className="stage-body mg-reveal" key={`reveal${round}`}>
          <Reveal
            values={cells as number[]} n={n}
            how={how ? (
              <div className="reveal stage-how">
                <span className="eyebrow">Cómo lo hice</span>
                <div className="steps">{squareSteps(n).map((s, k) => <div key={k} style={{ animationDelay: `${80 + k * 140}ms` }}>{s}</div>)}</div>
              </div>
            ) : undefined}
          >
            {solo && (clean
              ? <span className={`time-chip${ms <= MAGIC_SHOW.goalMs ? " fast" : ""}`}>en {sec(ms)} s</span>
              : <span className="pill">Corregido: el récord cuenta el primer intento</span>)}
            <button className="link" onClick={() => setHow(!how)}>{how ? "Ver las líneas" : "Cómo lo hice"}</button>
          </Reveal>
          <div className="stage-foot mg-foot">
            <button className="btn" onClick={again}>Otra vez</button>
            <button className="btn ghost" onClick={onExit}>Terminar</button>
          </div>
        </div>
      )}
    </div>
  );
}

/** La grilla de la tarjeta de Shows: el cuadrado del 87 con los colores del recorrido. */
export const MagicArt = () => <MagicGrid className="mg-is-art" cells={squareOf(87).map((v) => ({ v }))} tint label="El cuadrado del 87" />;
