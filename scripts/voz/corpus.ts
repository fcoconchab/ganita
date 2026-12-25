// Todo lo que la app puede decir en voz alta (De oído, Guarda de oído, Conversación, Simulacro y Probar).
// Lo usan la lista de piezas a grabar (lista.ts) y el test que exige que ninguna frase quede sin voz.
import { LESSONS } from "../../src/content/lessons";
import { CLOSE, SCENES, reaction, spoken } from "../../src/core/conversa";
import { DIARIAS_KEYED } from "../../src/core/diarias";
import { FORMA_KEYED } from "../../src/core/forma";
import { FACTS } from "../../src/core/facts";
import { GENERATORS } from "../../src/core/generators";
import { guardaRound } from "../../src/core/guarda";
import { MAGICO_LESSONS } from "../../src/core/magico";
import { KEYED_LESSONS } from "../../src/core/memoria";
import { guardaPhrase } from "../../src/core/oido";
import { phraseOf } from "../../src/core/palabras";
import { VOICE_SAMPLE, VOICE_WORDS } from "../../src/core/piezas";
import { rng } from "../../src/core/session";
import { LINES } from "../../src/core/simulacro";
import { ESTIMACIONES } from "../../src/content/estimaciones";
import { VERIFICAR_LESSONS } from "../../src/core/verificar";

const SILENT = [...KEYED_LESSONS, ...VERIFICAR_LESSONS, ...MAGICO_LESSONS, ...DIARIAS_KEYED, ...FORMA_KEYED];
/** Las lecciones que entran a De oído (las mismas que filtra App.tsx). */
export const EAR_LESSONS = LESSONS.filter((l) => GENERATORS[l.techniqueId] && !SILENT.includes(l.id));

/** Frases distintas: todos los hechos y `n` muestras de cada lección, escena y nivel de Guarda. */
export function corpus(n: number, seed: number): Set<string> {
  const out = new Set<string>([VOICE_SAMPLE, ...VOICE_WORDS, ...LINES, ...ESTIMACIONES.map((e) => e.ask)]);
  const r = rng(seed);
  for (const f of FACTS) {
    out.add(phraseOf({ a: f.a, b: f.b, op: f.pow ? "^" : "×" }));
    if (!f.pow) out.add(phraseOf({ a: f.b, b: f.a, op: "×" }));
  }
  for (const l of EAR_LESSONS) for (let k = 0; k < n; k++) out.add(phraseOf(GENERATORS[l.techniqueId](r)));
  for (let d = 3; d <= 7; d++) for (let k = 0; k < n; k++) out.add(guardaPhrase(guardaRound(r, d)));
  for (const s of SCENES) {
    for (let k = 0; k < n; k++) {
      s.make(r).forEach((t, i) => {
        out.add(spoken(t.text));
        // Conversación dice la reacción y lo que sigue en una sola frase
        for (const v of ["exact", "close", "zeros", "bad", "skip"] as const) out.add(spoken(`${reaction(v, t, k)} ${i === 2 ? CLOSE[k % CLOSE.length] : ""}`.trim()));
      });
    }
  }
  return out;
}
