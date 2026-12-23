// La voz de De oído y Conversación. Por defecto habla la voz propia (Dora o Alex, src/ui/vozpropia.ts), que suena con
// el iPhone en silencio. También se puede elegir una voz del sistema, que en silencio no suena; es además el respaldo
// si la propia no se pudo bajar. Las frases llegan ya escritas en palabras (src/core/palabras.ts).
// Las preferencias van en `ganita:voz`, aparte del progreso: las voces cambian de un teléfono a otro.
import { VOICE_WORDS } from "../core/piezas";
import { OWN_VOICES, loadOwn, ownBusy, ownReady, primeOwn, speakOwn, stopOwn, type OwnVoice } from "./vozpropia";

const KEY = "ganita:voz";

export interface VoicePrefs {
  /** velocidad: 0,9 pausada · 1 normal · 1,15 rápida */
  rate: number;
  /** voz propia, o "sistema" */
  who: OwnVoice | "sistema";
  /** con "sistema": voiceURI elegida; sin ella se usa la mejor voz en español */
  voice?: string;
}

export const RATES: { id: number; label: string }[] = [
  { id: 0.9, label: "Pausada" },
  { id: 1, label: "Normal" },
  { id: 1.15, label: "Rápida" },
];

export function loadVoicePrefs(): VoicePrefs {
  try {
    const raw = localStorage.getItem(KEY);
    const p = raw ? JSON.parse(raw) : null;
    if (p && typeof p.rate === "number" && p.rate >= 0.5 && p.rate <= 2) {
      // las preferencias de antes no traen `who`: pasan a la voz propia y conservan la velocidad
      const who = p.who === "sistema" || OWN_VOICES.some((v) => v.id === p.who) ? p.who : "dora";
      return { rate: p.rate, who, ...(typeof p.voice === "string" ? { voice: p.voice } : {}) };
    }
  } catch { /* sin almacenamiento: valores por defecto */ }
  return { rate: 1, who: "dora" };
}

export function saveVoicePrefs(p: VoicePrefs) {
  try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* nada */ }
}

const synth = (): SpeechSynthesis | null =>
  typeof window !== "undefined" && "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined" ? window.speechSynthesis : null;

export const voiceSupported = () => typeof Audio !== "undefined" || !!synth();
export const systemVoiceSupported = () => !!synth();

// Voces de broma de Apple que también aparecen en español: se dejan al final.
const NOVELTY = /albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|grandma|grandpa|abuel/i;

/** Qué tan buena es una voz para Ganita: chilena, después latinoamericana, después España. Menor es mejor. */
function rank(v: SpeechSynthesisVoice): number {
  const lang = v.lang.replace("_", "-").toLowerCase();
  let r = lang === "es-cl" ? 0 : /^es-(419|mx|us|ar|co|pe|uy|ve|ec|bo|py|cr|pa|do|gt|hn|ni|pr|sv|cu)$/.test(lang) ? 1 : lang === "es-es" ? 2 : 3;
  if (/premium|enhanced|mejorad|natural|neural/i.test(v.name)) r -= 0.5;
  if (NOVELTY.test(v.name)) r += 5;
  return r;
}

/**
 * Calidad según el identificador de Apple. El iPhone trae la misma voz dos veces con el mismo nombre:
 * "com.apple.voice.compact.es-MX.Paulina" y "com.apple.voice.super-compact.es-MX.Paulina", que suena peor.
 */
function quality(v: Pick<SpeechSynthesisVoice, "voiceURI" | "name">): number {
  const t = `${v.voiceURI} ${v.name}`;
  return /premium/i.test(t) ? 0 : /enhanced|mejorad/i.test(t) ? 1 : /super-compact/i.test(t) ? 4 : /compact/i.test(t) ? 2 : 3;
}

/** De las voces que se ven iguales en la lista queda solo la mejor. */
export function uniqueVoices<V extends Pick<SpeechSynthesisVoice, "voiceURI" | "name" | "lang">>(vs: V[]): V[] {
  const best = new Map<string, V>();
  for (const v of vs) {
    const label = voiceLabel(v);
    const old = best.get(label);
    if (!old || quality(v) < quality(old)) best.set(label, v);
  }
  return vs.filter((v) => best.get(voiceLabel(v)) === v);
}

/** Las voces del sistema en español, sin repetidas, la mejor primero. */
export function spanishVoices(): SpeechSynthesisVoice[] {
  const s = synth();
  if (!s) return [];
  return uniqueVoices(s.getVoices().filter((v) => /^es([-_]|$)/i.test(v.lang))).sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name));
}

/** Avisa cuando el teléfono termina de cargar sus voces (llegan tarde en Safari y Chrome). */
export function onVoicesChanged(cb: () => void): () => void {
  const s = synth();
  if (!s) return () => {};
  s.addEventListener?.("voiceschanged", cb);
  const id = setTimeout(cb, 400);
  return () => { s.removeEventListener?.("voiceschanged", cb); clearTimeout(id); };
}

export function pickVoice(prefs: VoicePrefs): SpeechSynthesisVoice | null {
  const vs = spanishVoices();
  return vs.find((v) => v.voiceURI === prefs.voice) ?? vs[0] ?? null;
}

/** "Paulina · México" */
export function voiceLabel(v: Pick<SpeechSynthesisVoice, "name" | "lang"> | null): string {
  if (!v) return "Voz del sistema";
  const region: Record<string, string> = {
    "es-CL": "Chile", "es-MX": "México", "es-US": "EE. UU.", "es-ES": "España", "es-AR": "Argentina", "es-CO": "Colombia", "es-419": "Latinoamérica",
  };
  const name = v.name.replace(/\s*\(.*\)\s*/, "").replace(/^(Microsoft|Google)\s+/, "");
  return `${name} · ${region[v.lang.replace("_", "-")] ?? "español"}`;
}

// Safari suelta la frase si nadie la referencia: se guardan las que están en curso.
const live = new Set<SpeechSynthesisUtterance>();

/**
 * Mientras se usa De oído o Conversación se pide sesión de reproducción (Safari 17 o más), como un video; al salir se
 * devuelve. Con la voz propia, el <audio> ya basta; así los sonidos de acierto no la vuelven a bajar a "ambiente".
 */
type AudioSessionNav = Navigator & { audioSession?: { type: string } };
export function voiceSession(on: boolean) {
  try {
    const as = (navigator as AudioSessionNav).audioSession;
    if (as) as.type = on ? "playback" : "auto";
  } catch { /* nada */ }
}

/** iPhone o iPad (el iPad nuevo dice ser Mac, pero tiene pantalla táctil). */
export function isIOS(): boolean {
  if (typeof navigator === "undefined") return false;
  return /iP(hone|ad|od)/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
}

/** Baja la voz elegida antes de que haga falta. Resuelve en true si quedó lista. */
export function preloadVoice(prefs: VoicePrefs = loadVoicePrefs()): Promise<boolean> {
  return prefs.who === "sistema" ? Promise.resolve(true) : loadOwn(prefs.who).then(() => true, () => false);
}
export const voiceReady = (prefs: VoicePrefs) => prefs.who === "sistema" || ownReady(prefs.who);

/** Qué revisar cuando no se oyó la voz. */
export const silentHelp = () => (loadVoicePrefs().who === "sistema" ? "sube el volumen o saca el modo silencio" : "sube el volumen");

/**
 * iOS solo deja hablar después de un toque. Se llama dentro del toque de "Empezar": dice "Escucha" y desde ahí
 * las frases siguientes suenan solas.
 */
export function unlockVoice(text: string = VOICE_WORDS[0]) {
  void speak(text);
}

/** Corta lo que esté sonando (solo si algo suena: en iOS, cancelar sin necesidad puede botar la frase siguiente). */
export function stopVoice() {
  stopOwn();
  try {
    const s = synth();
    if (s && (s.speaking || s.pending)) s.cancel();
  } catch { /* nada */ }
  live.clear();
}

function utterance(text: string, prefs: VoicePrefs, withVoice = true): SpeechSynthesisUtterance {
  const u = new SpeechSynthesisUtterance(text);
  const v = withVoice ? pickVoice(prefs) : null;
  if (v) u.voice = v;
  u.lang = v?.lang ?? "es-CL";
  u.rate = prefs.rate;
  u.volume = 1;
  live.add(u);
  const drop = () => live.delete(u);
  u.addEventListener?.("end", drop);
  u.addEventListener?.("error", drop);
  return u;
}

/** Cómo terminó una frase: "end" la dijo · "error" el teléfono la rechazó · "silent" nunca empezó · "none" sin voz. */
export type SpeakResult = "end" | "error" | "silent" | "none";

/**
 * Dice una frase con la voz elegida. Va dentro de un toque o después de uno. Si la voz propia no se pudo bajar
 * (primera vez sin internet) o le falta una pieza, habla la del sistema.
 */
export async function speak(text: string, prefs: VoicePrefs = loadVoicePrefs(), opts: { interrupt?: boolean } = {}): Promise<SpeakResult> {
  voiceSession(true);
  if (prefs.who === "sistema") return speakSystem(text, prefs, opts);
  if (opts.interrupt) stopVoice();
  if (!ownBusy()) primeOwn();
  const r = await speakOwn(prefs.who, text, prefs.rate);
  return r === "missing" ? speakSystem(text, prefs, opts) : r;
}

/**
 * La voz del sistema. No corta lo que esté sonando (en iOS, cortar y hablar al tiro hace que la frase nueva se pierda):
 * la pone en fila. Con `interrupt` corta primero y espera un momento. Resuelve cuando termina; si el navegador nunca
 * avisa el final, resuelve igual por tiempo estimado. Si la voz elegida falla, reintenta con la del sistema.
 */
function speakSystem(text: string, prefs: VoicePrefs, opts: { interrupt?: boolean }): Promise<SpeakResult> {
  const s = synth();
  if (!s) return Promise.resolve("none");
  return new Promise((resolve) => {
    let done = false;
    let started = false;
    let retried = false;
    const finish = (r: SpeakResult) => { if (!done) { done = true; clearTimeout(guard); resolve(r); } };
    // unos 14 caracteres por segundo a velocidad normal, más margen (y lo que haya en fila)
    const guard = setTimeout(() => finish(started ? "end" : "silent"), 2500 + (text.length * 95) / prefs.rate);
    const go = (withVoice: boolean) => {
      try {
        s.resume();
        const u = utterance(text, prefs, withVoice);
        u.onstart = () => { started = true; };
        u.onend = () => finish("end");
        u.onerror = (e) => {
          const err = (e as SpeechSynthesisErrorEvent).error;
          if (err === "interrupted" || err === "canceled") return finish("end");
          // la voz elegida no está disponible: otra vez con la del sistema
          if (!retried && withVoice) { retried = true; go(false); return; }
          finish("error");
        };
        s.speak(u);
      } catch {
        finish("none");
      }
    };
    if (opts.interrupt && (s.speaking || s.pending)) {
      s.cancel();
      setTimeout(() => go(true), 150);
    } else go(true);
  });
}
