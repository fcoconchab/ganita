import { type CSSProperties, useEffect, useMemo, useRef } from "react";
import { LESSONS } from "../content/lessons";
import { fmt } from "../core/facts";
import { STAGE_LABEL, lessonLadder } from "../core/ladder";
import type { Progress } from "../core/storage";
import { HARD_EFFORT, VACIO, canSolve, cuentaText, effortOf, escribir, fmtSigned, leer, resolver, teclear, type Cuenta, type Escrito, type Ruta } from "../core/tucuenta";
import { CuentaPic } from "../ui/CuentaPic";
import { IconBack, IconChevron, IconDelete } from "../ui/icons";
import { Key } from "../ui/Keypad";
import { useKept } from "../ui/kept";
import { Ring } from "../ui/Ring";
import { keepTogether } from "../ui/text";

interface Props {
  progress: Progress;
  now: number;
  onBack: () => void;
  onTechnique: (id: string) => void;
  onFact: (id: string) => void;
}

const EXAMPLES: Cuenta[] = [{ a: 37, op: "×", b: 89 }, { a: 15, op: "%", b: 46000 }, { a: 84000, op: "÷", b: 12 }, { a: 20000, op: "−", b: 13450 }];
const RECENT = 4;
const same = (x: Cuenta, y: Cuenta) => x.a === y.a && x.op === y.op && x.b === y.b;
const lessonOf = (id: string | null) => (id ? LESSONS.find((l) => l.id === id) : undefined);
const nameOf = (r: Ruta) => lessonOf(r.lesson)?.title ?? r.name ?? "";

/** El esfuerzo en puntos: llenos, cuentas de una cifra; huecos, cifras que hay que guardar. */
function Pips({ r }: { r: Ruta }) {
  const { ops, hold } = r.effort;
  return (
    <span className="tc-pips" role="img" aria-label={`${ops} ${ops === 1 ? "cuenta chica" : "cuentas chicas"}${hold ? ` y ${hold} ${hold === 1 ? "cifra guardada" : "cifras guardadas"}` : ""}`}>
      {Array.from({ length: ops }, (_, k) => <i key={k} />)}
      {Array.from({ length: hold }, (_, k) => <i key={`h${k}`} className="hold" />)}
      {ops + hold === 0 && <small>Sale sola</small>}
    </span>
  );
}

/** Lo escrito, como se lee: 45990 → 45.990. */
const typed = (s: string) => { const [i, d] = s.split(","); return `${i.replace(/\B(?=(\d{3})+(?!\d))/g, ".")}${d === undefined ? "" : `,${d}`}`; };

function Writing({ e, set, onSolve, recent }: { e: Escrito; set: (f: (p: Escrito) => Escrito) => void; onSolve: (c: Cuenta) => void; recent: Cuenta[] }) {
  const c = leer(e), ok = !!c && canSolve(c), empty = !e.a;
  const press = (k: string) => set((p) => teclear(p, k));
  const go = () => { if (c && ok) onSolve(c); };
  // también con el teclado del computador
  const latest = useRef({ press, go });
  latest.current = { press, go };
  useEffect(() => {
    const MAP: Record<string, string> = { "*": "×", x: "×", "/": "÷", "-": "−", "+": "+", "%": "%", ".": ",", ",": ",", Backspace: "⌫" };
    const h = (ev: KeyboardEvent) => {
      if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
      if (ev.key === "Enter") { ev.preventDefault(); latest.current.go(); }
      else if (/^\d$/.test(ev.key)) latest.current.press(ev.key);
      else if (MAP[ev.key]) { ev.preventDefault(); latest.current.press(MAP[ev.key]); }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);

  const left = `${typed(e.a)}${e.op === "%" ? "%" : ""}`, right = typed(e.b), sign = e.op === "%" ? "de" : e.op;
  const len = left.length + right.length + (e.op ? 2 : 0);
  const chips = recent.length ? recent : EXAMPLES;
  const key = (k: string, cls = "key", label = k) => <Key key={k} label={label} className={cls} onPress={() => press(k)}>{k === "²" ? "x²" : k}</Key>;
  const op = (k: string, label: string) => key(k, `key tc-op${e.op === k ? " on" : ""}`, label);
  return (
    <>
      <div className="tc-write">
        <div className={`tc-typed num${empty ? " empty" : ""}`} style={{ fontSize: `min(${Math.min(62, 560 / Math.max(6, len))}px, ${Math.min(17, 152 / Math.max(6, len))}vw)` }} aria-live="polite">
          {empty ? <><i className="caret" /><span>¿Qué cuenta tienes?</span></> : (
            <>
              <span>{left}</span>
              {e.op && <span className="op">{sign}</span>}
              {right && <span>{right}</span>}
              <i className="caret" />
            </>
          )}
        </div>
        {c && !ok ? <p className="small tc-no">{c.b === 0 ? "Por cero no se puede dividir." : "Da casi cero: no hay nada que calcular de cabeza."}</p> : (
          <div className="tc-try">
            <span className="small muted">{recent.length ? "Las últimas" : "Prueba con una de estas"}</span>
            <div className="chips">{chips.map((x) => <button key={cuentaText(x)} className="tc-chip num" onClick={() => { set(() => escribir(x)); onSolve(x); }}>{cuentaText(x)}</button>)}</div>
          </div>
        )}
      </div>
      <div className="tc-pad">
        <div className="tc-keys" aria-label="Teclado para escribir la cuenta">
          {key("1")}{key("2")}{key("3")}{op("÷", "Dividido por")}
          {key("4")}{key("5")}{key("6")}{op("×", "Por")}
          {key("7")}{key("8")}{key("9")}{op("−", "Menos")}
          {key(",", "key", "Coma")}{key("0")}{key("000", "key zeros", "Tres ceros")}{op("+", "Más")}
          {key("²", "key tc-op soft", "Al cuadrado")}{op("%", "Por ciento de")}
          <Key label="Borrar" className="key fn" onPress={() => press("⌫")}><IconDelete /></Key>
          <button className="btn tc-go" disabled={!ok} onClick={go}>Ver la ruta</button>
        </div>
      </div>
    </>
  );
}

function Answer({ c, progress, now, onTechnique, onFact, onEdit }: { c: Cuenta; onEdit: () => void } & Pick<Props, "progress" | "now" | "onTechnique" | "onFact">) {
  const r = useMemo(() => resolver(c)!, [c]);
  const [pick, setPick] = useKept<{ key: string; id: string } | null>("cuenta.ruta", null);
  const key = cuentaText(c);
  const { rutas, ojo } = r;
  const shown = rutas.find((x) => pick?.key === key && x.id === pick.id) ?? rutas[0];
  const knows = (x: Ruta) => !x.lesson || !!progress.lessons[x.lesson];
  // a la vista: la más corta, la mejor con lo que ya sabes y la que sigue
  const mine = rutas.find((x) => x.lesson && knows(x));
  const list = rutas.filter((x, k) => k < 3 || x === mine || x === shown).slice(0, 4);
  const lesson = shown && lessonOf(shown.lesson);
  const stage = lesson && lessonLadder(progress, lesson, now);
  const top = rutas[0], tied = shown && effortOf(shown) === effortOf(top);
  const hard = !top || effortOf(top) >= HARD_EFFORT;
  const total = `${r.exact ? "=" : "≈"} ${fmtSigned(r.answer)}`;
  const rough = ojo && (
    <section className="card tc-rough">
      <div className="row between"><h2 className="card-title">Si basta el tamaño</h2><b className="num tc-approx" style={{ "--n": fmt(ojo.value).length + 2 } as CSSProperties}>≈ {fmt(ojo.value)}</b></div>
      <ol className="tc-steps small">{ojo.steps.slice(0, -1).map((s, k) => <li key={k}>{keepTogether(s)}</li>)}</ol>
      <p className="small muted">Queda {Math.abs(ojo.offPct) < 0.1 ? "a menos de 0,1%" : `${fmt(Math.round(Math.abs(ojo.offPct) * 10) / 10)}% ${ojo.offPct > 0 ? "arriba" : "abajo"}`} del exacto.</p>
      <button className="link small" onClick={() => onTechnique(ojo.lesson)}>Ver la técnica: {lessonOf(ojo.lesson)!.title}</button>
    </section>
  );
  return (
    <div className="lesson-body tc-answer">
      <button className="tc-sum" onClick={onEdit} aria-label={`${key} ${total}. Tocar para cambiarla`}>
        <span className="num" style={{ "--n": Math.max(9, key.length) } as CSSProperties}>{key}</span>
        <b className="num" style={{ "--n": Math.max(7, total.length) } as CSSProperties}>{total}</b>
      </button>
      {c.op === "%" && c.a < 100 && c.a > 0 && (
        <div className="tc-extra small"><span>Con {fmt(c.a)}% menos<b className="num">{fmt(Number((c.b - r.answer).toPrecision(15)))}</b></span><span>Con {fmt(c.a)}% más<b className="num">{fmt(Number((c.b + r.answer).toPrecision(15)))}</b></span></div>
      )}
      {hard && (
        <p className="tc-hard">{top ? "De cabeza cuesta. Si puedes, estímala y deja el exacto para el papel." : "El exacto es para el papel o la calculadora. De cabeza, estímala."}</p>
      )}
      {hard && rough}
      {shown && (
        <section className="card tc-route" key={shown.id}>
          <div className="tc-route-head">
            {lesson && stage && <Ring level={stage.level} icon={lesson.icon} size={54} fading={stage.fading} />}
            <div>
              <span className="eyebrow">{shown === top ? "La ruta más corta" : tied ? "Igual de corta" : "Otra ruta"}</span>
              <h2 className="card-title">{nameOf(shown)}</h2>
            </div>
          </div>
          <CuentaPic pic={shown.pic} />
          <p className="tc-why">{keepTogether(shown.why)}</p>
          <ol className="tc-steps num">
            {shown.steps.map((s, k) => <li key={k} className={k === shown.steps.length - 1 ? "end" : ""} style={{ animationDelay: `${0.15 + k * 0.12}s` }}>{s}</li>)}
          </ol>
          {lesson && stage ? (
            <button className="btn block line tc-learn" onClick={() => onTechnique(lesson.id)}>
              {stage.stage === "nueva" ? `Aprender esta técnica · ${lesson.minutes} min` : `Ver la técnica · ${STAGE_LABEL[stage.stage]}`}
            </button>
          ) : shown.fact ? <button className="btn block line tc-learn" onClick={() => onFact(shown.fact!)}>Ver esta tabla</button> : null}
        </section>
      )}
      {list.length > 1 && (
        <section className="tc-others">
          <h2 className="card-title">Comparadas</h2>
          <div className="tc-list">
            {list.map((x) => (
              <button key={x.id} aria-pressed={x === shown} onClick={(ev) => { setPick({ key, id: x.id }); ev.currentTarget.closest(".tc-answer")?.scrollTo({ top: 0, behavior: "smooth" }); }}>
                <span className="tc-row-name"><b>{nameOf(x)}</b>{x === mine && x !== top ? <small className="ok">Con lo que ya sabes</small> : !knows(x) ? <small>Por aprender</small> : null}</span>
                <Pips r={x} />
                <IconChevron />
              </button>
            ))}
          </div>
          <p className="small muted tc-legend-p"><span className="tc-pips"><i /></span> una cuenta de una cifra <span className="tc-pips"><i className="hold" /></span> una cifra que guardas en la cabeza. Es un conteo de pasos, no de segundos.</p>
        </section>
      )}
      {!hard && rough}
    </div>
  );
}

/** Tu cuenta: escribes una cuenta real y ves la ruta más corta para hacerla de cabeza, con su porqué y su lección. */
export function TuCuenta({ progress, now, onBack, onTechnique, onFact }: Props) {
  const [e, setE] = useKept<Escrito>("cuenta.escrito", VACIO);
  const [c, setC] = useKept<Cuenta | null>("cuenta.vista", null);
  const [recent, setRecent] = useKept<Cuenta[]>("cuenta.ultimas", []);
  const solve = (x: Cuenta) => { setC(x); setRecent((rs) => [x, ...rs.filter((y) => !same(x, y))].slice(0, RECENT)); };
  return (
    <div className="drill tc">
      <div className="drill-top">
        <button className="close" onClick={c ? () => setC(null) : onBack} aria-label={c ? "Volver a escribir" : "Volver"}><IconBack /></button>
        <h1 className="tc-title">Tu cuenta</h1>
      </div>
      {c
        ? <Answer c={c} progress={progress} now={now} onTechnique={onTechnique} onFact={onFact} onEdit={() => setC(null)} />
        : <Writing e={e} set={setE} onSolve={solve} recent={recent} />}
      {c && <div className="lesson-foot"><button className="btn block" onClick={() => { setE(VACIO); setC(null); }}>Otra cuenta</button></div>}
    </div>
  );
}
