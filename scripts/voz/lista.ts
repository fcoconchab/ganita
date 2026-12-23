// Lista de piezas a grabar, cada una con su contexto (lo que va antes y después en una frase real): así se graba
// dentro de la frase y se recorta, y la entonación queda natural. Uso: npx vite-node scripts/voz/lista.ts salida.json
import { writeFileSync } from "node:fs";
import { COMMA_MS, NUMBER_PIECES, pieces } from "../../src/core/piezas";
import { corpus } from "./corpus";

interface Take { key: string; pre: string; text: string; post: string }

const join = (xs: { key: string; gap: number }[]) => xs.map((p) => p.key.split("|")[0] + (p.gap === COMMA_MS ? "," : "")).join(" ");

const numbers = new Set(NUMBER_PIECES);
const takes = new Map<string, Take>();
for (const phrase of corpus(6000, 7)) {
  const ps = pieces(phrase);
  let from = 0;
  ps.forEach((p, k) => {
    const tone = p.key.slice(-1);
    if (tone === "m") return;
    const sentence = ps.slice(from, k + 1);
    from = k + 1;
    sentence.forEach((q, j) => {
      if (numbers.has(q.key) || takes.has(q.key)) return;
      const end = tone === "q" ? "?" : ".";
      const isLast = j === sentence.length - 1;
      takes.set(q.key, {
        key: q.key,
        pre: join(sentence.slice(0, j)),
        text: q.key.split("|")[0] + (isLast ? end : q.gap ? "," : ""),
        post: isLast ? "" : join(sentence.slice(j + 1)) + end,
      });
    });
  });
}

// los números se graban siempre en la misma frase, para que todos suenen parejos
for (const key of NUMBER_PIECES) {
  const [text, tone] = key.split("|");
  const vowel = /^[aeou]/.test(text);
  const before = /^por |^por$/.test(text) ? "siete" : /^(mil|mill|bill)/.test(text) ? "da siete" : text === "coma" ? "da siete" : key === "uno|f" ? "da doscientos" : vowel ? "ahora," : "da";
  const after = /^mill|^bill/.test(text) ? "de pesos." : text === "por ciento" ? "de siete." : text === "coma" ? "dos por siete." : /cient[oa]s$|^quinient[oa]s$|^ciento$|^mil$/.test(text) ? "treinta por siete." : "por siete.";
  takes.set(key, tone === "f" ? { key, pre: /^por /.test(text) ? "siete" : before, text: `${text}.`, post: "" } : { key, pre: before, text, post: after });
}

const out = process.argv[2] ?? "piezas.json";
writeFileSync(out, JSON.stringify([...takes.values()], null, 1));
console.log(`${takes.size} piezas en ${out}`);
