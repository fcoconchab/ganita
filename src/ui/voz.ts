// La voz del teléfono (hito 4·1, De oído): síntesis del navegador, sin archivos.
// Las frases llegan ya escritas en palabras (src/core/palabras.ts). Las preferencias van en `ganita:voz`,
// aparte del progreso: las voces cambian de un teléfono a otro.

const KEY = "ganita:voz";

export interface VoicePrefs {
  /** velocidad: 0,9 pausada · 1 normal · 1,15 rápida */
  rate: number;
  /** voiceURI elegida; sin ella se usa la mejor voz en español */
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
    if (p && typeof p.rate === "number" && p.rate >= 0.5 && p.rate <= 2) return { rate: p.rate, ...(typeof p.voice === "string" ? { voice: p.voice } : {}) };
  } catch { /* sin almacenamiento: valores por defecto */ }
  return { rate: 1 };
}

export function saveVoicePrefs(p: VoicePrefs) {
  try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* nada */ }
}

const synth = (): SpeechSynthesis | null =>
  typeof window !== "undefined" && "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined" ? window.speechSynthesis : null;

export const voiceSupported = () => !!synth();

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

/** Las voces en español, la mejor primero. */
export function spanishVoices(): SpeechSynthesisVoice[] {
  const s = synth();
  if (!s) return [];
  return s.getVoices().filter((v) => /^es([-_]|$)/i.test(v.lang)).sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name));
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
export function voiceLabel(v: SpeechSynthesisVoice | null): string {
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
 * iOS trata el audio de la página como "ambiente" y lo calla con el interruptor de silencio.
 * Mientras se usa De oído se pide sesión de reproducción (Safari 17 o más), como un video; al salir se devuelve.
 * Por sí sola no basta para la voz: falta el clip mudo de primeMedia.
 */
type AudioSessionNav = Navigator & { audioSession?: { type: string } };
export function voiceSession(on: boolean) {
  try {
    const as = (navigator as AudioSessionNav).audioSession;
    if (as) as.type = on ? "playback" : "auto";
  } catch { /* nada */ }
  if (!on && clip) { try { clip.pause(); } catch { /* nada */ } }
}

/** iPhone o iPad (el iPad nuevo dice ser Mac, pero tiene pantalla táctil). */
export function isIOS(): boolean {
  if (typeof navigator === "undefined") return false;
  return /iP(hone|ad|od)/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
}

/** Un WAV mudo de 0,05 s (8 kHz, 8 bits, mono) armado en memoria: 400 muestras en el punto medio (128). */
export function silentWav(samples = 400): Uint8Array {
  const b = new Uint8Array(44 + samples);
  const v = new DataView(b.buffer);
  const tag = (at: number, t: string) => { for (let i = 0; i < 4; i++) b[at + i] = t.charCodeAt(i); };
  tag(0, "RIFF"); v.setUint32(4, 36 + samples, true); tag(8, "WAVE");
  tag(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true);
  tag(36, "data"); v.setUint32(40, samples, true);
  b.fill(128, 44);
  return b;
}

let clip: HTMLAudioElement | null = null;
/**
 * En iOS, la voz del navegador obedece al interruptor de silencio aunque se pida sesión de reproducción.
 * Lo que la hace sonar es que un elemento de audio de la página suene primero: se toca un clip mudo justo antes
 * de cada frase. El primero tiene que ir dentro de un toque; después iOS deja repetir el mismo elemento.
 */
function primeMedia() {
  if (!isIOS() || typeof Audio === "undefined") return;
  try {
    if (!clip) {
      const url = URL.createObjectURL(new Blob([silentWav()], { type: "audio/wav" }));
      clip = new Audio(url);
      clip.setAttribute("x-webkit-airplay", "deny");
      clip.preload = "auto";
    }
    clip.currentTime = 0;
    void clip.play().catch(() => { /* sin toque previo: la voz suena igual sin silencio */ });
  } catch { /* nada */ }
}

/**
 * iOS solo deja hablar después de un toque. Se llama dentro del toque de "Empezar": dice "Escucha" y desde ahí
 * las frases siguientes suenan solas. Antes era una frase muda, pero iOS la descarta y no queda desbloqueado.
 */
export function unlockVoice(text = "Escucha.") {
  const s = synth();
  if (!s) return;
  voiceSession(true);
  primeMedia();
  try {
    s.resume();
    const u = utterance(text, loadVoicePrefs());
    s.speak(u);
  } catch { /* nada */ }
}

/** Corta lo que esté sonando (solo si algo suena: en iOS, cancelar sin necesidad puede botar la frase siguiente). */
export function stopVoice() {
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
 * Dice una frase. No corta lo que esté sonando (en iOS, cortar y hablar al tiro hace que la frase nueva se pierda):
 * la pone en fila. Con `interrupt` corta primero y espera un momento. Resuelve cuando termina; si el navegador nunca
 * avisa el final, resuelve igual por tiempo estimado. Si la voz elegida falla, reintenta con la del sistema.
 */
export function speak(text: string, prefs: VoicePrefs = loadVoicePrefs(), opts: { interrupt?: boolean } = {}): Promise<SpeakResult> {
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
    voiceSession(true);
    primeMedia();
    if (opts.interrupt && (s.speaking || s.pending)) {
      s.cancel();
      setTimeout(() => go(true), 150);
    } else go(true);
  });
}
