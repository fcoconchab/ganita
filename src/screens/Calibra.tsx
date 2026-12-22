// Juego de calibración (hito 7): intro con tu historial, la apuesta sobre la escala de ceros, la revelación y el resultado.
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { DATOS, DATO_BY_ID, TOPIC_LABEL, type Datum } from "../content/datos";
import {
  CAL_CONF, CAL_ROUND, bigText, buildCalibra, calSummary, historyText, inside, leanText, middleOf, missText, posOf, roughText,
  roundVerdict, scaleOf, stopAt, stops, timesText, typicalWidth, valueText, type Bet, type CalSummary, type Scale,
} from "../core/calibra";
import type { Progress } from "../core/storage";
import { Beads, type Mark } from "../ui/Drill";
import { haptic } from "../ui/haptics";
import { IconCheck, IconChevron, IconClose } from "../ui/icons";
import { sfx } from "../ui/sound";
import { useCountUp } from "../ui/useCountUp";

interface Props {
  progress: Progress;
  /** cada rango queda guardado al fijarlo */
  onBet: (b: Bet) => void;
  onRound: () => void;
  /** abre la ficha de "Entre dos cotas" */
  onCotas: () => void;
  onExit: () => void;
}

const PCT = Math.round(CAL_CONF * 100);

export function Calibra({ progress, onBet, onRound, onCotas, onExit }: Props) {
  const [round, setRound] = useState<{ data: Datum[]; seed: number } | null>(null);
  const [bets, setBets] = useState<Bet[]>([]);
  const [done, setDone] = useState(false);

  const start = () => {
    const seed = Date.now() >>> 0;
    setRound({ data: buildCalibra(progress.log, seed), seed });
    setBets([]);
    setDone(false);
  };

  if (!round) return <Intro summary={calSummary(progress.log)} onStart={start} onCotas={onCotas} onExit={onExit} />;
  if (done) return <Result bets={bets} summary={calSummary(progress.log)} onAgain={start} onExit={onExit} />;

  const marks: (Mark | null)[] = round.data.map((_, k) => (bets[k] ? (inside(bets[k]) ? "ok" : "bad") : null));
  return (
    <Play
      key={round.seed}
      data={round.data} seed={round.seed} marks={marks}
      onBet={(b) => { setBets((bs) => [...bs, b]); onBet(b); }}
      onDone={() => { onRound(); sfx.done(); setDone(true); }}
      onExit={onExit}
    />
  );
}

// ---------------------------------------------------------------- intro

function Gauge({ s }: { s: CalSummary }) {
  const pct = s.n ? Math.round((s.hits / s.n) * 100) : 0;
  const shown = useCountUp(pct);
  const tone = s.verdict === "justo" ? "good" : s.verdict === "pocos" ? "" : "off";
  return (
    <div className="cb-gauge-box">
      <div className="cb-gauge-nums">
        <span><b className="num">{shown}%</b><small>aciertas</small></span>
        <span className="right"><b className="num">{PCT}%</b><small>prometes</small></span>
      </div>
      <div className={`cb-gauge ${tone}`} role="img" aria-label={`Aciertas ${pct}% y prometes ${PCT}%`}>
        <i style={{ width: `${shown}%` }} />
        <em style={{ left: `${PCT}%` }} />
      </div>
    </div>
  );
}

function Intro({ summary: s, onStart, onCotas, onExit }: { summary: CalSummary; onStart: () => void; onCotas: () => void; onExit: () => void }) {
  return (
    <div className="drill">
      <div className="drill-top">
        <button className="close" onClick={onExit} aria-label="Salir"><IconClose /></button>
        <span className="eyebrow" style={{ flex: 1, textAlign: "center" }}>Mundo real</span>
        <span className="drill-count" />
      </div>
      <div className="lesson-body mode-intro">
        <div className="mode-hero">
          <CalMark />
          <div>
            <h2 className="title-xl" style={{ fontSize: 30 }}>Calibración</h2>
            <p className="muted">¿Aciertas tanto como crees? Te preguntan un dato que no sabes y respondes con un rango, como en una entrevista.</p>
          </div>
        </div>

        {s.n > 0 ? (
          <div className="card cb-card">
            <div className="row between">
              <span className="eyebrow">Tu calibración</span>
              <span className="small muted">{s.n === 1 ? "1 rango" : `${s.n} rangos`}</span>
            </div>
            <Gauge s={s} />
            <p className="cb-say">{historyText(s)}</p>
            <p className="small muted">Tu techo suele ser {timesText(s.width)} veces tu piso. Has visto {s.seen} de {DATOS.length} datos.</p>
          </div>
        ) : (
          <div className="card cb-card">
            <span className="eyebrow">Por qué cuesta</span>
            <p>En un estudio de 2005, la gente dio rangos con {PCT}% de seguridad y acertó <b>entre 23% y 44%</b>. Casi todos los hacemos muy angostos.</p>
          </div>
        )}

        <ol className="cb-steps">
          <li><b className="num">1</b><span><b>Parte de lo absurdo</b><small>La escala empieza enorme. Baja el techo y sube el piso hasta donde todavía te sientas seguro.</small></span></li>
          <li><b className="num">2</b><span><b>Haz la prueba de la ruleta</b><small>¿Prefieres apostar a tu rango o a una ruleta que gana 9 de 10? Si prefieres la ruleta, ábrelo. Si prefieres tu rango, apriétalo.</small></span></li>
          <li><b className="num">3</b><span><b>Fíjalo con {PCT}%</b><small>De {CAL_ROUND} datos, 9 deberían caer adentro. Sin reloj.</small></span></li>
        </ol>

        <button className="cb-link" onClick={onCotas}>
          <span><b>Entre dos cotas</b><small>La lección para sacar un número del medio de tu rango</small></span>
          <IconChevron />
        </button>
      </div>
      <div className="lesson-foot">
        <button className="btn block" onClick={onStart}>Jugar {CAL_ROUND} datos</button>
      </div>
    </div>
  );
}

/** El dibujo del juego: un rango sobre la escala y el dato adentro. */
export function CalMark({ size = 84 }: { size?: number }) {
  return (
    <svg className="cb-mark" width={size} height={size} viewBox="0 0 84 84" aria-hidden="true">
      <path d="M22 8v68" className="axis" />
      {[8, 21.6, 35.2, 48.8, 62.4, 76].map((y) => <path key={y} d={`M17 ${y}h10`} className="axis" />)}
      <rect x="36" y="20" width="30" height="42" rx="9" className="band" />
      <path d="M32 20h38M32 62h38" className="edge" />
      <circle cx="51" cy="36" r="5.5" className="dot" />
    </svg>
  );
}

// ---------------------------------------------------------------- jugar

type End = "lo" | "hi";

function Play({ data, seed, marks, onBet, onDone, onExit }: {
  data: Datum[]; seed: number; marks: (Mark | null)[]; onBet: (b: Bet) => void; onDone: () => void; onExit: () => void;
}) {
  const [k, setK] = useState(0);
  const d = data[k];
  const next = () => { if (k + 1 < data.length) setK(k + 1); else onDone(); };
  return (
    <div className="drill cb-play">
      <div className="drill-top">
        <button className="close" onClick={onExit} aria-label="Salir"><IconClose /></button>
        <Beads marks={marks} current={k} />
        <span className="drill-count num">{k + 1}/{data.length}</span>
      </div>
      <Question key={d.id} d={d} seed={seed + k * 101} last={k + 1 === data.length} onBet={onBet} onNext={next} />
    </div>
  );
}

function Question({ d, seed, last, onBet, onNext }: { d: Datum; seed: number; last: boolean; onBet: (b: Bet) => void; onNext: () => void }) {
  const scale = useMemo(() => scaleOf(d, seed), [d, seed]);
  const list = useMemo(() => stops(scale), [scale]);
  const top = list.length - 1;
  const [lo, setLo] = useState(0);
  const [hi, setHi] = useState(top);
  const [active, setActive] = useState<End | null>(null);
  const [bet, setBet] = useState<Bet | null>(null);
  const shownAt = useRef(Date.now());
  const ready = lo > 0 && hi < top;
  const pLo = posOf(scale, list[lo]), pHi = posOf(scale, list[hi]);

  // las puntas nunca se cruzan: queda al menos un paso entre ellas
  const move = useCallback((end: End, i: number) => {
    if (end === "lo") setLo(Math.max(0, Math.min(i, hi - 1)));
    else setHi(Math.min(top, Math.max(i, lo + 1)));
  }, [hi, lo, top]);

  // arrastre: se toma la punta más cercana y se mueve lo mismo que el dedo (sin saltar al tocar)
  const stage = useRef<HTMLDivElement>(null);
  const drag = useRef<{ end: End; y: number; pos: number; h: number; decade: number } | null>(null);
  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (bet || drag.current || !stage.current) return;
    const box = stage.current.getBoundingClientRect();
    const at = 1 - (e.clientY - box.top) / box.height;
    const end: End = Math.abs(at - pHi) < Math.abs(at - pLo) || (pHi - pLo < 0.02 && at > pHi) ? "hi" : "lo";
    drag.current = { end, y: e.clientY, pos: end === "hi" ? pHi : pLo, h: box.height, decade: -99 };
    setActive(end);
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const drift = (e: PointerEvent<HTMLDivElement>) => {
    const g = drag.current;
    if (!g) return;
    const i = stopAt(list, scale, Math.min(1, Math.max(0, g.pos - (e.clientY - g.y) / g.h)));
    const decade = Math.floor(Math.log10(list[i]) + 1e-9);
    if (g.decade !== -99 && decade !== g.decade) haptic("tap");
    g.decade = decade;
    move(g.end, i);
  };
  const up = () => { drag.current = null; setActive(null); };

  const keys = (end: End) => (e: KeyboardEvent) => {
    const by = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 8, PageDown: -8 }[e.key];
    if (!by || bet) return;
    e.preventDefault();
    move(end, (end === "lo" ? lo : hi) + by);
  };

  const fix = () => {
    const b: Bet = { id: d.id, lo: list[lo], hi: list[hi], value: d.value, ms: Date.now() - shownAt.current };
    setBet(b);
    onBet(b);
    if (inside(b)) { sfx.ok(3); haptic("ok"); } else { sfx.bad(); haptic("bad"); }
  };

  const ok = bet ? inside(bet) : false;
  const pVal = posOf(scale, d.value);
  const mid = middleOf(list[lo], list[hi]);

  return (
    <>
      <div className="cb-ask">
        <span className="eyebrow">{TOPIC_LABEL[d.topic]}{d.year ? ` · dato de ${d.year}` : ""}</span>
        <h2>{d.q}</h2>
      </div>

      <div className={`cb-stage${bet ? (ok ? " ok" : " bad") : ""}`} onPointerDown={down} onPointerMove={drift} onPointerUp={up} onPointerCancel={up}>
        <div className="cb-track" ref={stage}>
          <Ruler scale={scale} d={d} />
          <div className="cb-band" style={{ bottom: `${pLo * 100}%`, top: `${(1 - pHi) * 100}%` }}>
            {pHi - pLo > 0.16 && <span className="cb-width num">×{timesText(list[hi] / list[lo])}</span>}
          </div>
          {(["hi", "lo"] as End[]).map((end) => {
            const i = end === "hi" ? hi : lo;
            const moved = end === "hi" ? hi < top : lo > 0;
            return (
              <div
                key={end} role="slider" tabIndex={bet ? -1 : 0} onKeyDown={keys(end)}
                aria-label={end === "hi" ? "Techo" : "Piso"} aria-orientation="vertical" aria-disabled={!!bet}
                aria-valuemin={0} aria-valuemax={top} aria-valuenow={i} aria-valuetext={valueText(d, list[i])}
                className={`cb-handle ${end}${active === end ? " on" : ""}${moved ? "" : " hint"}`}
                style={{ bottom: `${(end === "hi" ? pHi : pLo) * 100}%` }}
              >
                <span className="cb-knob">{end === "hi" ? "Techo" : "Piso"}<Grip /></span>
              </div>
            );
          })}
          {bet && (
            <div className="cb-truth" style={{ bottom: `${pVal * 100}%` }}>
              <span className="num">{valueText({ pre: d.pre }, d.value)}</span>
            </div>
          )}
        </div>
      </div>

      {!bet ? (
        <>
          <div className="cb-reads">
            {(["lo", "hi"] as End[]).map((end) => {
              const i = end === "hi" ? hi : lo;
              const name = end === "hi" ? "techo" : "piso";
              return (
                <div key={end} className={`cb-read${active === end ? " on" : ""}`}>
                  <button onClick={() => { sfx.tap(); move(end, i - 1); }} aria-label={`Bajar el ${name}`} disabled={end === "lo" ? lo === 0 : hi === lo + 1}>−</button>
                  <span><small>{name}</small><b className="num">{d.pre ? `${d.pre}${d.pre === "$" ? "" : " "}` : ""}{bigText(list[i])}</b></span>
                  <button onClick={() => { sfx.tap(); move(end, i + 1); }} aria-label={`Subir el ${name}`} disabled={end === "lo" ? lo === hi - 1 : hi === top}>+</button>
                </div>
              );
            })}
          </div>
          <div className="lesson-foot cb-foot">
            <button className="btn block" disabled={!ready} onClick={fix}>
              {ready ? `Fijar con ${PCT}% de seguridad` : lo === 0 && hi === top ? "Arrastra el techo y el piso" : hi === top ? "Ahora baja el techo" : "Ahora sube el piso"}
            </button>
          </div>
        </>
      ) : (
        <div className="cb-reveal" role="status">
          <div className="cb-verdict">
            <span className={`pill ${ok ? "good" : "bad"}`}>{ok ? <><IconCheck />Adentro</> : missText(bet)}</span>
            <span className="small muted">{ok ? `El medio de tu rango: ${roughText(mid)}` : `Dijiste ${bigText(bet.lo)} a ${bigText(bet.hi)}`}</span>
          </div>
          <p className="cb-value num">{d.approx && <small>unos </small>}{valueText(d, d.value)}</p>
          {d.tip && <p className="cb-tip">{d.tip}</p>}
          <Source d={d} />
          <button className="btn block" onClick={onNext} autoFocus>{last ? "Ver mi calibración" : "Siguiente"}</button>
        </div>
      )}
    </>
  );
}

const Grip = () => <svg width="12" height="16" viewBox="0 0 12 16" aria-hidden="true"><path d="M2.5 6L6 2.5 9.5 6M2.5 10L6 13.5 9.5 10" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>;

function Ruler({ scale, d }: { scale: Scale; d: Datum }) {
  const n = scale.to - scale.from;
  return (
    <div className="cb-ruler" aria-hidden="true">
      {Array.from({ length: n + 1 }, (_, i) => (
        <span key={i} className="cb-tick num" style={{ bottom: `${(i / n) * 100}%` }}>
          <b>{d.pre === "$" ? "$" : ""}{bigText(Number((10 ** (scale.from + i)).toPrecision(3)))}</b><i />
        </span>
      ))}
    </div>
  );
}

const Source = ({ d }: { d: Datum }) => (
  <a className="cb-source" href={d.url} target="_blank" rel="noreferrer">Fuente: {d.source}{d.year && !d.source.includes(d.year) ? `, ${d.year}` : ""} ↗</a>
);

// ---------------------------------------------------------------- resultado

function Result({ bets, summary, onAgain, onExit }: { bets: Bet[]; summary: CalSummary; onAgain: () => void; onExit: () => void }) {
  const [open, setOpen] = useState<string | null>(null);
  const hits = bets.filter(inside).length;
  const shown = useCountUp(hits, 700);
  const v = roundVerdict(bets);
  const lean = leanText(bets);
  const good = hits >= 8;
  useEffect(() => { if (hits >= 9) sfx.milestone(); }, [hits]);

  // todos los rangos en la misma regla: el dato al centro y cada raya a un cero de distancia
  const reach = Math.min(3, Math.max(1, Math.ceil(Math.max(...bets.map((b) => Math.max(Math.abs(Math.log10(b.lo / b.value)), Math.abs(Math.log10(b.hi / b.value))))))));
  const x = (n: number, value: number) => Math.min(100, Math.max(0, 50 + (Math.log10(n / value) / reach) * 50));

  return (
    <div className="drill">
      <div className="drill-top">
        <button className="close" onClick={onExit} aria-label="Salir"><IconClose /></button>
        <span className="eyebrow" style={{ flex: 1, textAlign: "center" }}>Calibración</span>
        <span className="drill-count" />
      </div>
      <div className="lesson-body cb-result">
        <div className="cb-score">
          <b className={`num${good ? " good" : ""}`}>{shown}<small> de {bets.length}</small></b>
          <span className="small muted">prometiste {Math.round(CAL_CONF * bets.length)}</span>
          <h2 className="title-xl">{v.title}</h2>
          <p className="muted">{v.body}</p>
        </div>

        <div className="card cb-chart">
          <div className="row between">
            <span className="eyebrow">Tus rangos contra el dato</span>
            <span className="small muted">ancho típico: ×{timesText(typicalWidth(bets))}</span>
          </div>
          <div className="cb-axis num" aria-hidden="true">
            <span /><span className="cb-axis-l"><i style={{ left: "0%" }}>÷{bigText(10 ** reach)}</i><i style={{ left: "50%" }}>dato</i><i style={{ left: "100%" }}>×{bigText(10 ** reach)}</i></span>
          </div>
          <ul>
            {bets.map((b, i) => {
              const d = DATO_BY_ID[b.id];
              const ok = inside(b);
              const l = x(b.lo, b.value), r = x(b.hi, b.value);
              return (
                <li key={b.id} className={ok ? "ok" : "bad"}>
                  <button onClick={() => setOpen(open === b.id ? null : b.id)} aria-expanded={open === b.id} aria-label={`${d.short}: ${ok ? "adentro" : "afuera"}`}>
                    <span className="cb-name">{d.short}</span>
                    <span className="cb-lane">
                      <em />
                      <i style={{ left: `${l}%`, width: `${Math.max(1.5, r - l)}%`, animationDelay: `${i * 55}ms` }} />
                    </span>
                  </button>
                  {open === b.id && (
                    <div className="cb-detail">
                      <b className="num">{d.approx ? "Unos " : ""}{valueText(d, d.value)}</b>
                      <span className="small muted">Dijiste entre {valueText({ pre: d.pre }, b.lo)} y {valueText({ pre: d.pre }, b.hi)}.{ok ? "" : ` ${missText(b)}.`}</span>
                      {d.tip && <span className="small">{d.tip}</span>}
                      <Source d={d} />
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
          <p className="small muted">Toca un dato para ver su valor y su fuente.</p>
        </div>

        {lean && <div className="card cb-lean"><p>{lean}</p></div>}

        {summary.n > bets.length && (
          <div className="card cb-card">
            <div className="row between"><span className="eyebrow">Con todas tus rondas</span><span className="small muted">{summary.n} rangos</span></div>
            <Gauge s={summary} />
            <p className="cb-say">{historyText(summary)}</p>
          </div>
        )}
      </div>
      <div className="lesson-foot row" style={{ gap: 10 }}>
        <button className="btn ghost" style={{ flex: 1 }} onClick={onExit}>Terminar</button>
        <button className="btn" style={{ flex: 1 }} onClick={onAgain}>Otra ronda</button>
      </div>
    </div>
  );
}
