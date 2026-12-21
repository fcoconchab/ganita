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

// Safari suelta la frase si nadie la referencia: se guarda la actual.
let current: SpeechSynthesisUtterance | null = null;

/**
 * iOS solo deja hablar después de un toque. Se llama dentro del toque de "Empezar": dice una frase muda
 * y desde ahí las siguientes suenan solas.
 */
export function unlockVoice() {
  const s = synth();
  if (!s) return;
  try {
    const u = new SpeechSynthesisUtterance(" ");
    u.volume = 0;
    current = u;
    s.speak(u);
  } catch { /* nada */ }
}

export function stopVoice() {
  try { synth()?.cancel(); } catch { /* nada */ }
}

/**
 * Dice una frase. Resuelve cuando termina; si el navegador nunca avisa el final (pasa en iOS),
 * resuelve igual por tiempo estimado.
 */
export function speak(text: string, prefs: VoicePrefs = loadVoicePrefs()): Promise<"end" | "none"> {
  const s = synth();
  if (!s) return Promise.resolve("none");
  return new Promise((resolve) => {
    let done = false;
    const finish = (r: "end" | "none") => { if (!done) { done = true; clearTimeout(guard); resolve(r); } };
    // unos 14 caracteres por segundo a velocidad normal, más margen
    const guard = setTimeout(() => finish("end"), 1500 + (text.length * 95) / prefs.rate);
    try {
      s.cancel();
      const u = new SpeechSynthesisUtterance(text);
      const v = pickVoice(prefs);
      if (v) u.voice = v;
      u.lang = v?.lang ?? "es-CL";
      u.rate = prefs.rate;
      u.onend = () => finish("end");
      u.onerror = () => finish("end");
      current = u;
      s.speak(u);
    } catch {
      finish("none");
    }
  });
}

/** Para los tests de pantalla: saber si hay una frase en curso. */
export const speaking = () => !!current && !!synth()?.speaking;
