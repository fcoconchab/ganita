import { describe, expect, it } from "vitest";
import { corpus } from "../scripts/voz/corpus";
import { FADE, ONSET_LEVEL, VOICE_HZ, cutPiece, joinPieces, readPack, wav16 } from "../src/core/audio";
import { COMMA_MS, NUMBER_PIECES, SIGN_MS, STOP_MS, VOICE_SAMPLE, VOICE_WORDS, pieces } from "../src/core/piezas";
import { phraseOf } from "../src/core/palabras";
import { uniqueVoices } from "../src/ui/voz";
import alex from "../src/content/voz/alex.bin?inline";
import dora from "../src/content/voz/dora.bin?inline";

const keys = (s: string) => pieces(s).map((p) => p.key);
const packs = Object.entries({ dora, alex }).map(([id, data]) => {
  const bin = atob(data.slice(data.indexOf(",") + 1));
  return { id, pack: readPack(Uint8Array.from(bin, (c) => c.charCodeAt(0)).buffer) };
});

describe("piezas de una frase", () => {
  it("una tabla son dos piezas", () => {
    expect(keys("Siete por ocho")).toEqual(["siete|m", "por ocho|f"]);
  });

  it("los números se arman por partes y el resto va en trozos enteros", () => {
    expect(keys("Ochenta y tres mil doscientos pesos más IVA. ¿Total con IVA?")).toEqual([
      "ochenta y tres|m", "mil|m", "doscientos|m", "pesos más iva|f", "total con iva|q",
    ]);
  });

  it("de 11 a 15 van pegados a su centena", () => {
    expect(keys("Ochocientos doce menos ciento quince")).toEqual(["ochocientos doce|m", "menos|m", "ciento quince|f"]);
    expect(keys("Ochocientos veinte")).toEqual(["ochocientos|m", "veinte|f"]);
  });

  it("«por ciento» es porcentaje, salvo que siga un número", () => {
    expect(keys("Quince por ciento de ochenta y cuatro.")).toEqual(["quince|m", "por ciento|m", "de|m", "ochenta y cuatro|f"]);
    expect(keys("Treinta y ocho multiplicado por ciento veinticinco")).toEqual(["treinta y ocho|m", "multiplicado por|m", "ciento|m", "veinticinco|f"]);
  });

  it("«un» es número solo junto a una cifra: un millón, pero un café", () => {
    expect(keys("Un millón doscientos un mil pesos.")).toEqual(["un|m", "millón|m", "doscientos|m", "un|m", "mil|m", "pesos|f"]);
    expect(keys("Se toma un café.")).toEqual(["se toma un café|f"]);
  });

  it("las pausas: coma, punto y un respiro después del signo", () => {
    expect(pieces("Margen diez, fuga dos. Novecientos menos setecientos").map((p) => p.gap)).toEqual([0, COMMA_MS, 0, STOP_MS, 0, SIGN_MS, 0]);
  });

  it("al juntar las piezas vuelve la frase completa, palabra por palabra", () => {
    const plain = (s: string) => s.toLowerCase().replace(/[^a-záéíóúüñ ]/g, " ").replace(/\s+/g, " ").trim();
    for (const s of corpus(150, 3)) expect(plain(keys(s).map((k) => k.split("|")[0]).join(" "))).toBe(plain(s));
  });
});

describe.each(packs)("grabación de $id", ({ pack: p }) => {
  it("cada pieza calza con su espacio", () => {
    let at = 0;
    for (const [k, [offset, bytes, onset, samples]] of Object.entries(p.index)) {
      expect(offset, k).toBe(at);
      at += bytes;
      expect(samples, k).toBeGreaterThan(VOICE_HZ * 0.05);
      expect(samples, k).toBeLessThan(VOICE_HZ * 8);
      expect(onset, k).toBeLessThan(samples);
      expect(onset, k).toBeGreaterThan(-200);
      expect(new Uint8Array(p.mp3(k))[0], k).toBe(0xff); // cabecera de mp3
    }
  });

  it("no falta ninguna pieza de lo que la app puede decir (si falla: scripts/voz/README.md)", () => {
    const { index } = p;
    const missing = new Set(NUMBER_PIECES.filter((k) => !index[k]));
    for (const seed of [1, 2]) for (const s of corpus(1200, seed)) for (const k of keys(s)) if (!index[k]) missing.add(k);
    for (let n = 1; n <= 9999; n++) for (const k of keys(phraseOf({ a: n, b: n, op: "×" }))) if (!index[k]) missing.add(k);
    for (const s of [VOICE_SAMPLE, ...VOICE_WORDS]) for (const k of keys(s)) if (!index[k]) missing.add(k);
    expect([...missing]).toEqual([]);
  });
});

describe("audio", () => {
  const tone = (n: number, v = 0.5) => new Float32Array(n).fill(v);

  it("ubica la pieza por su primer sonido, sin importar el silencio que agregue el navegador", () => {
    const body = new Float32Array(1000).fill(0.2, 100);
    for (const delay of [0, 529, 1105, 2400]) {
      const decoded = new Float32Array(delay + 1000 + 700);
      decoded.set(body, delay);
      expect(Array.from(cutPiece(decoded, [0, 0, 100, 1000]))).toEqual(Array.from(body));
    }
    expect(ONSET_LEVEL).toBeLessThan(0.2);
  });

  it("pega las piezas con fundido o las separa con su pausa", () => {
    expect(joinPieces([{ pcm: tone(1000), gap: 0 }, { pcm: tone(1000), gap: 0 }])).toHaveLength(2000 - FADE);
    const j = joinPieces([{ pcm: tone(1000), gap: 100 }, { pcm: tone(1000), gap: 0 }]);
    expect(j).toHaveLength(2000 + VOICE_HZ / 10);
    expect(j[1500]).toBe(0);
    expect(joinPieces([])).toHaveLength(0);
  });

  it("arma un WAV de 16 bits válido y no satura", () => {
    const v = new DataView(wav16(new Float32Array([0, 1, -1, 3])));
    const tag = (at: number) => String.fromCharCode(...[0, 1, 2, 3].map((i) => v.getUint8(at + i)));
    expect([tag(0), tag(8), tag(12), tag(36)]).toEqual(["RIFF", "WAVE", "fmt ", "data"]);
    expect(v.getUint32(24, true)).toBe(VOICE_HZ);
    expect(v.getUint32(40, true)).toBe(8);
    expect([0, 1, 2, 3].map((i) => v.getInt16(44 + i * 2, true))).toEqual([0, 32767, -32767, 32767]);
  });
});

describe("voces del iPhone", () => {
  const voice = (name: string, lang: string, kind: string) => ({ name, lang, voiceURI: `com.apple.voice.${kind}.${lang}.${name}` });

  it("de dos con el mismo nombre queda la de mejor calidad, venga en el orden que venga", () => {
    const list = [
      voice("Paulina", "es-MX", "super-compact"), voice("Paulina", "es-MX", "compact"),
      voice("Mónica", "es-ES", "compact"), voice("Mónica", "es-ES", "super-compact"),
    ];
    const want = ["com.apple.voice.compact.es-MX.Paulina", "com.apple.voice.compact.es-ES.Mónica"];
    expect(uniqueVoices(list).map((v) => v.voiceURI)).toEqual(want);
    expect(uniqueVoices([...list].reverse()).map((v) => v.voiceURI).sort()).toEqual([...want].sort());
    expect(uniqueVoices([...list, voice("Paulina", "es-MX", "enhanced")]).map((v) => v.voiceURI)).toContain("com.apple.voice.enhanced.es-MX.Paulina");
  });

  it("el mismo nombre en otro país es otra voz", () => {
    expect(uniqueVoices([voice("Eddy", "es-MX", "compact"), voice("Eddy", "es-ES", "compact")])).toHaveLength(2);
  });
});
