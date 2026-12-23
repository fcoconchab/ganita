// De oído (hito 4·1): elegir la voz y su velocidad, y empezar la ronda o Guarda de oído.
import { useEffect, useState } from "react";
import { EAR_ROUND, earRecent, earVsRead } from "../core/oido";
import { VOICE_SAMPLE } from "../core/piezas";
import { GUARDA_MAX, GUARDA_PASS, GUARDA_ROUNDS, guardaRecent } from "../core/guarda";
import type { Progress } from "../core/storage";
import { EarWaves } from "../ui/Drill";
import { IconChevron, IconClose } from "../ui/icons";
import {
  RATES, loadVoicePrefs, onVoicesChanged, pickVoice, preloadVoice, saveVoicePrefs, silentHelp, spanishVoices, speak, stopVoice, unlockVoice, isIOS,
  systemVoiceSupported, voiceLabel, voiceReady, voiceSession, voiceSupported, type SpeakResult, type VoicePrefs,
} from "../ui/voz";
import { OWN_VOICES } from "../ui/vozpropia";

interface Props {
  progress: Progress;
  /** técnicas aprendidas que entran a la ronda */
  learned: number;
  onRound: () => void;
  onGuarda: () => void;
  onExit: () => void;
}

const sec = (ms: number) => (ms / 1000).toFixed(1).replace(".", ",");

export function EarIntro({ progress, learned, onRound, onGuarda, onExit }: Props) {
  const [prefs, setPrefs] = useState<VoicePrefs>(() => loadVoicePrefs());
  const [, setTick] = useState(0);
  const [testing, setTesting] = useState(false);
  const [tested, setTested] = useState<SpeakResult | null>(null);
  useEffect(() => onVoicesChanged(() => setTick((n) => n + 1)), []);
  const supported = voiceSupported();
  // la voz propia se baja una vez, al abrir la pantalla o al elegirla
  const [load, setLoad] = useState<"wait" | "ok" | "fail">(() => (voiceReady(prefs) ? "ok" : "wait"));
  useEffect(() => {
    let on = true;
    setLoad(voiceReady(prefs) ? "ok" : "wait");
    void preloadVoice(prefs).then((ok) => { if (on) setLoad(ok ? "ok" : "fail"); });
    return () => { on = false; };
  }, [prefs.who]);
  const system = prefs.who === "sistema";
  const voices = system ? spanishVoices() : [];
  const voice = pickVoice(prefs);
  const vs = earVsRead(progress.log);
  const recent = earRecent(progress.log);
  const g = guardaRecent(progress.log, true);

  const change = (p: Partial<VoicePrefs>) => {
    const next = { ...prefs, ...p };
    stopVoice();
    setTested(null);
    setPrefs(next);
    saveVoicePrefs(next);
  };

  // la frase de prueba se dice dentro del toque: así iOS la deja sonar
  const test = () => {
    setTesting(true);
    setTested(null);
    void speak(VOICE_SAMPLE, prefs, { interrupt: true })
      .then((r) => { setTesting(false); setTested(r); });
  };
  const exit = () => { stopVoice(); voiceSession(false); onExit(); };

  const start = (go: () => void) => { unlockVoice(); go(); };

  return (
    <div className="drill">
      <div className="drill-top">
        <button className="close" onClick={exit} aria-label="Salir"><IconClose /></button>
        <span className="eyebrow" style={{ flex: 1, textAlign: "center" }}>Modos</span>
        <span className="drill-count" />
      </div>
      <div className="lesson-body mode-intro">
        <div className="mode-hero">
          <EarWaves on={testing} size={112} />
          <div>
            <h2 className="title-xl" style={{ fontSize: 30 }}>De oído</h2>
            <p className="muted">En una reunión nadie te muestra el número: te lo dicen. Acá la app lo dice y no lo escribe. El reloj parte cuando termina de hablar.</p>
          </div>
        </div>

        {!supported ? (
          <div className="card nudge"><span className="small"><b>Este navegador no tiene voz.</b> Las preguntas se mostrarán escritas.</span></div>
        ) : (
          <div className="card voice-card">
            <div className="row voice-head">
              <span className="eyebrow">Voz</span>
              <button className="btn ghost small-btn" onClick={test} disabled={testing || load === "wait"}>{testing ? "Hablando…" : "Probar"}</button>
            </div>
            <div className={`speed${systemVoiceSupported() ? "" : " two"}`} role="radiogroup" aria-label="Elegir voz">
              {OWN_VOICES.map((v) => (
                <button key={v.id} role="radio" aria-checked={prefs.who === v.id} className={prefs.who === v.id ? "on" : ""} onClick={() => change({ who: v.id })}>{v.name}</button>
              ))}
              {systemVoiceSupported() && (
                <button role="radio" aria-checked={system} className={system ? "on" : ""} onClick={() => change({ who: "sistema" })}>{isIOS() ? "Del iPhone" : "Del sistema"}</button>
              )}
            </div>
            {system && (voices.length > 1 ? (
              <select className="voice-select" value={voice?.voiceURI ?? ""} onChange={(e) => change({ voice: e.target.value })} aria-label="Elegir voz del sistema">
                {voices.map((v) => <option key={v.voiceURI} value={v.voiceURI}>{voiceLabel(v)}</option>)}
              </select>
            ) : <b className="voice-name">{voiceLabel(voice)}</b>)}
            <div className="speed" role="radiogroup" aria-label="Velocidad">
              {RATES.map((r) => (
                <button key={r.id} role="radio" aria-checked={prefs.rate === r.id} className={prefs.rate === r.id ? "on" : ""} onClick={() => change({ rate: r.id })}>{r.label}</button>
              ))}
            </div>
            {tested !== null && tested !== "end" ? (
              <span className="small voice-help" role="status"><b>No sonó.</b> Con la app abierta, {silentHelp()}. Después toca Probar otra vez.</span>
            ) : load === "wait" ? (
              <span className="voice-tip small" role="status"><IconSound /><span>Bajando la voz, 5 MB. Es una sola vez y después funciona sin internet.</span></span>
            ) : load === "fail" ? (
              <span className="voice-tip small" role="status"><IconSilent /><span><b>No se pudo bajar la voz.</b> Por ahora habla la del sistema, que no suena en silencio. Se intenta de nuevo al volver acá con internet.</span></span>
            ) : isIOS() && (
              <span className="voice-tip small">
                {system ? <IconSilent /> : <IconSound />}
                {system
                  ? <span>Las voces del iPhone <b>no suenan en silencio</b>. Dora y Alex sí.</span>
                  : <span>Suena <b>aunque el iPhone esté en silencio</b>, como un video. Usa el volumen de siempre.</span>}
              </span>
            )}
            {system && voices.length === 0 && <span className="small muted">Usa la voz del sistema. En el iPhone puedes bajar voces en español en Ajustes › Accesibilidad › Contenido leído.</span>}
          </div>
        )}

        <button className="card mode-row" onClick={() => start(onRound)}>
          <span className="mode-art num" aria-hidden="true">{EAR_ROUND}</span>
          <span className="node-text">
            <b>Ronda de oído</b>
            <span className="small muted">{learned > 0 ? `Tablas y ${learned === 1 ? "tu técnica aprendida" : `tus ${learned} técnicas aprendidas`}, mezcladas.` : "Tablas de tus niveles abiertos."} Unos 2 minutos.</span>
            {recent.played > 0 && <span className="small muted">Última: {recent.ok} de {recent.played} bien</span>}
          </span>
          <IconChevron />
        </button>

        <button className="card mode-row" onClick={() => start(onGuarda)}>
          <span className="mode-art num" aria-hidden="true">{"•".repeat(Math.min(g.digits, 4))}</span>
          <span className="node-text">
            <b>Guarda de oído · {g.digits} cifras</b>
            <span className="small muted">Te dicen una cifra y lo que hay que hacerle. No la ves nunca.</span>
            {g.played > 0 && <span className="small muted">{g.ok} de {g.played} bien{g.digits < GUARDA_MAX ? ` · con ${GUARDA_PASS} de ${GUARDA_ROUNDS} subes a ${g.digits + 1}` : ""}</span>}
          </span>
          <IconChevron />
        </button>

        {vs && (
          <div className="ear-compare">
            <span className="eyebrow">Oír contra leer, en tus tablas</span>
            <div className="ear-bars-cmp">
              <div><span className="small muted">Leyendo</span><i style={{ width: `${Math.min(100, (vs.read / Math.max(vs.ear, vs.read)) * 100)}%` }} /><b className="num">{sec(vs.read)} s</b></div>
              <div><span className="small muted">De oído</span><i className="ear" style={{ width: `${Math.min(100, (vs.ear / Math.max(vs.ear, vs.read)) * 100)}%` }} /><b className="num">{sec(vs.ear)} s</b></div>
            </div>
            <span className="small muted">{Math.round(vs.ear / 100) > Math.round(vs.read / 100) ? `Oír te cuesta ${sec(Math.round(vs.ear / 100) * 100 - Math.round(vs.read / 100) * 100)} s más. La brecha se cierra con práctica.` : "Oír ya no te cuesta más que leer."}</span>
          </div>
        )}
        <p className="small muted">Es práctica: no cambia la fecha de tus repasos. Si te pierdes, toca Otra vez; el reloj sigue corriendo, como en la vida.</p>
      </div>
    </div>
  );
}

/** Parlante con ondas: se oye. */
function IconSound() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" />
      <path d="M15.5 9.2a4 4 0 0 1 0 5.6M18.3 6.5a8 8 0 0 1 0 11" />
    </svg>
  );
}

/** Campana tachada: el interruptor de silencio del iPhone. */
function IconSilent() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 9a6 6 0 0 1 9.5-4.9M18 9.5V13l2 3H8" />
      <path d="M4 16h1l1-3V11" />
      <path d="M10 20a2 2 0 0 0 4 0" />
      <path d="M3 3l18 18" />
    </svg>
  );
}
