// Pestaña Mundo real (hito 3): los valores de hoy en Chile, sus anclas para calcular de cabeza,
// las lecciones de plata y la Ronda Chile (escenarios mezclados de lo aprendido).
import { fmt } from "../core/facts";
import { dolarAnchor, ratesStatus, shortDate, ufAnchor, ufInDollars, type Quote, type Rates } from "../core/indicadores";
import type { Progress } from "../core/storage";
import { CHILE_GROUPS, CHILE_LESSON_IDS, LESSONS } from "../content/lessons";
import { routeIds } from "../content/rutas";
import { lessonPacing } from "../core/ladder";
import { IconLock, IconRefresh } from "../ui/icons";
import type { RatesState } from "../ui/rates";
import { CAL_ROUND, calSummary, historyText } from "../core/calibra";
import { boletaLast } from "../core/boleta";
import { BoletaMark } from "./Boleta";
import { CalMark } from "./Calibra";
import { Node } from "./Learn";

interface Props {
  progress: Progress;
  now: number;
  rates: Rates;
  ratesState: RatesState;
  onRefresh: () => void;
  onTechnique: (id: string) => void;
  onRound: () => void;
  onBoleta: () => void;
  onCalibra: () => void;
}

/** Preguntas de la Ronda Chile. */
export const ROUND_COUNT = 8;

/** 41.558,04 → ["41.558", "04"] (sin redondear la parte entera). */
const money = (v: number): [string, string] => {
  const [i, d] = v.toFixed(2).split(".");
  return [fmt(Number(i)), d];
};

/** El dólar de los últimos días como una curva fina, con su mínimo y máximo. */
function Spark({ serie }: { serie: Quote[] }) {
  const vs = serie.map((q) => q.value);
  const lo = Math.min(...vs), hi = Math.max(...vs);
  const span = hi - lo || 1;
  const x = (k: number) => 4 + (k / (serie.length - 1)) * 292;
  const y = (v: number) => 40 - ((v - lo) / span) * 34;
  const d = vs.map((v, k) => `${k ? "L" : "M"}${x(k).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
  const last = vs[vs.length - 1];
  return (
    <div className="m-spark">
      <svg viewBox="0 0 300 46" preserveAspectRatio="none" aria-hidden="true">
        <path d={`${d} L${x(vs.length - 1)} 46 L4 46 Z`} className="area" />
        <path d={d} className="curve" />
        <circle cx={x(vs.length - 1)} cy={y(last)} r="3.5" className="dot" />
      </svg>
      <div className="row between small muted num">
        <span>{shortDate(serie[0].date)}</span>
        <span>mín {fmt(Math.round(lo))} · máx {fmt(Math.round(hi))}</span>
        <span>{shortDate(serie[serie.length - 1].date)}</span>
      </div>
    </div>
  );
}

export function Mundo({ progress, now, rates, ratesState, onRefresh, onTechnique, onRound, onBoleta, onCalibra }: Props) {
  const lessons = CHILE_LESSON_IDS.map((id) => LESSONS.find((l) => l.id === id)!);
  const learned = lessons.filter((l) => progress.lessons[l.id]);
  const status = ratesStatus(rates, now, ratesState === "fallo");
  const ua = ufAnchor(rates.uf.value);
  const da = dolarAnchor(rates.dolar.value);
  const next = lessonPacing(progress, LESSONS, now, routeIds(progress.settings.goal)).next;
  const cal = calSummary(progress.log);
  const bol = boletaLast(progress.log);
  const firstNew = lessons.find((l) => !progress.lessons[l.id]);

  return (
    <div className="screen">
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <span className="eyebrow">Aplicar · Chile</span>
        <h1 className="title-xl">Mundo real</h1>
        <p className="muted">Las cuentas de plata de todos los días, con los valores de hoy.</p>
      </div>

      <div className="card hero m-today">
        <div className="row between">
          <span className="eyebrow">Hoy en Chile</span>
          <button className={`m-refresh${ratesState === "bajando" ? " spin" : ""}`} onClick={onRefresh} aria-label="Actualizar valores" disabled={ratesState === "bajando"}>
            <IconRefresh />
          </button>
        </div>
        <div className="m-quotes">
          <div>
            <span className="m-q-name">UF</span>
            <b className="num">${money(rates.uf.value)[0]}<small>,{money(rates.uf.value)[1]}</small></b>
            <span className="small muted num">{shortDate(rates.uf.date)}</span>
          </div>
          <div>
            <span className="m-q-name">Dólar</span>
            <b className="num">${money(rates.dolar.value)[0]}<small>,{money(rates.dolar.value)[1]}</small></b>
            <span className="small muted num">{shortDate(rates.dolar.date)}</span>
          </div>
        </div>
        {rates.serie && rates.serie.length > 2 && <Spark serie={rates.serie} />}
        <div className="m-anchors">
          <span className="small muted" style={{ fontWeight: 700 }}>Para calcular hoy</span>
          <div className="m-chips num">
            <span><small>UF</small>≈ {fmt(ua.anchor)}{ua.rest ? <i> = {fmt(ua.base)} + {fmt(ua.rest)}</i> : null}</span>
            <span><small>Dólar</small>≈ {fmt(da.anchor)}{da.rest ? <i> = {fmt(da.base)} {da.rest > 0 ? "+" : "−"} {fmt(Math.abs(da.pct))}%</i> : null}</span>
            <span><small>1 UF</small>≈ US$ {fmt(ufInDollars(rates))}</span>
          </div>
        </div>
        <p className={`small m-status${status.stale ? " stale" : ""}`}>
          <i />{status.label}{ratesState === "bajando" ? " · actualizando…" : ""}
        </p>
      </div>

      <div className="card m-round">
        <div className="row between">
          <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <span className="eyebrow">Ronda Chile</span>
            <h3 className="card-title" style={{ fontSize: 21 }}>{ROUND_COUNT} escenarios mezclados</h3>
          </div>
          {/* el contador es de lecciones aprendidas, no de escenarios: lo dice abajo */}
          <span className="m-round-count">
            <b className="num">{learned.length}<small>/{lessons.length}</small></b>
            <span>lecciones</span>
          </span>
        </div>
        <p className="small muted">
          {learned.length
            ? `Arriendos, cuentas, compras en dólares y créditos, con ${learned.length === 1 ? "la lección" : `las ${learned.length} lecciones`} de plata que ya aprendiste. Es práctica: no mueve tus repasos.`
            : "Ocho cuentas con contexto: arriendos en UF, cuentas con propina, compras en dólares. Mezcla las lecciones de plata que vayas aprendiendo."}
        </p>
        {learned.length
          ? <button className="btn block" onClick={onRound}>Jugar la ronda</button>
          : <div className="m-locked"><IconLock /><span>Se abre con tu primera lección de abajo</span></div>}
      </div>

      <div className="card bo-mundo">
        <div className="row">
          <BoletaMark size={68} />
          <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <span className="eyebrow">La boleta</span>
            <h3 className="card-title" style={{ fontSize: 21 }}>¿Cuánto suma todo?</h3>
          </div>
        </div>
        <p className="small muted">
          {bol
            ? `Vas en ${bol.n} montos por boleta, ${bol.via === "u" ? "de a uno" : "a la vista"}. La cuenta del restaurante, el súper o los gastos del mes.`
            : "Los platos del restaurante, el súper o los gastos del mes: sumas todo de cabeza y revisas si la cuenta está bien."}
        </p>
        <button className="btn ghost block" onClick={onBoleta}>Sumar boletas</button>
      </div>

      <div className="card cb-mundo">
        <div className="row">
          <CalMark size={68} />
          <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <span className="eyebrow">Calibración</span>
            <h3 className="card-title" style={{ fontSize: 21 }}>¿Aciertas tanto como crees?</h3>
          </div>
        </div>
        <p className="small muted">
          {cal.n
            ? `Prometes 90% y aciertas ${Math.round((cal.hits / cal.n) * 100)}%. ${historyText(cal)}`
            : "Das un piso y un techo para un dato que no sabes. Sirve para entrevistas y reuniones, cuando te piden una cifra y hay que decir qué tan segura es."}
        </p>
        <button className="btn ghost block" onClick={onCalibra}>Jugar {CAL_ROUND} datos</button>
      </div>

      {CHILE_GROUPS.map((g) => (
        <section key={g.title} className="tramo">
          <div className="tramo-head">
            <span className={`tramo-n shows${g.icon.length > 2 ? " tiny" : g.icon.length > 1 ? " small" : ""}`}>{g.icon}</span>
            <span className="tramo-name">
              <b>{g.title}</b>
              <span className="small muted">{g.note}</span>
            </span>
            <span className="tramo-count num">{g.ids.filter((id) => progress.lessons[id]).length}/{g.ids.length}</span>
          </div>
          <div className="nodes">
            {g.ids.map((id) => {
              const l = lessons.find((x) => x.id === id)!;
              return <Node key={id} l={l} p={progress} now={now} current={next?.id === id || (!next && firstNew?.id === id)} onTap={() => onTechnique(id)} />;
            })}
          </div>
        </section>
      ))}

      <p className="small muted" style={{ textAlign: "center", padding: "0 12px" }}>
        UF y dólar observado de mindicador.cl, con datos del Banco Central y el SII. Sin conexión se usa el último valor guardado.
      </p>
    </div>
  );
}
