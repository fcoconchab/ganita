// Audio de la voz propia, sin tocar el navegador: leer el paquete de piezas, unirlas y armar un WAV.

/** Muestras por segundo de las piezas grabadas. */
export const VOICE_HZ = 24_000;
/** Las piezas entran y salen con un fundido de este largo: al unirlas se superponen y no se oye el corte. */
export const FADE = 160;
/** Nivel que marca el primer sonido de una pieza (el mismo que usa scripts/voz/grabar.py). */
export const ONSET_LEVEL = 0.03;

/** Dónde está cada pieza: inicio y largo del mp3, muestras desde el inicio de la pieza al primer sonido, muestras totales. */
export type PieceSpot = [offset: number, bytes: number, onset: number, samples: number];

export interface VoicePack {
  index: Record<string, PieceSpot>;
  /** el mp3 de una pieza */
  mp3: (key: string) => ArrayBuffer;
}

/** Paquete: largo del índice (4 bytes, little endian), índice en JSON y los mp3 uno tras otro. */
export function readPack(buf: ArrayBuffer): VoicePack {
  const n = new DataView(buf).getUint32(0, true);
  const index = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))) as Record<string, PieceSpot>;
  const base = 4 + n;
  return { index, mp3: (key) => { const [o, len] = index[key]; return buf.slice(base + o, base + o + len); } };
}

/**
 * Recorta la pieza de lo decodificado. Cada navegador agrega un silencio distinto al comienzo de un mp3:
 * se ubica por su primer sonido, no por la posición.
 */
export function cutPiece(decoded: Float32Array, spot: PieceSpot): Float32Array {
  const [, , onset, samples] = spot;
  const first = decoded.findIndex((x) => Math.abs(x) >= ONSET_LEVEL);
  const start = Math.max(0, first) - onset;
  const out = new Float32Array(samples);
  for (let i = Math.max(0, -start); i < samples && start + i < decoded.length; i++) out[i] = decoded[start + i];
  return out;
}

/** Une las piezas: pegadas con fundido, o separadas por su pausa. */
export function joinPieces(parts: { pcm: Float32Array; gap: number }[]): Float32Array {
  const starts: number[] = [];
  let at = 0;
  parts.forEach((p) => {
    starts.push(at);
    at += p.pcm.length + (p.gap ? Math.round((p.gap / 1000) * VOICE_HZ) : -FADE);
  });
  const last = parts.length - 1;
  const out = new Float32Array(parts.length ? starts[last] + parts[last].pcm.length : 0);
  parts.forEach((p, k) => { for (let i = 0; i < p.pcm.length; i++) out[starts[k] + i] += p.pcm[i]; });
  return out;
}

/** WAV de 16 bits, mono. */
export function wav16(pcm: Float32Array, hz = VOICE_HZ): ArrayBuffer {
  const buf = new ArrayBuffer(44 + pcm.length * 2);
  const v = new DataView(buf);
  const tag = (at: number, t: string) => { for (let i = 0; i < 4; i++) v.setUint8(at + i, t.charCodeAt(i)); };
  tag(0, "RIFF"); v.setUint32(4, 36 + pcm.length * 2, true); tag(8, "WAVE");
  tag(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, hz, true); v.setUint32(28, hz * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  tag(36, "data"); v.setUint32(40, pcm.length * 2, true);
  for (let i = 0; i < pcm.length; i++) v.setInt16(44 + i * 2, Math.round(Math.max(-1, Math.min(1, pcm[i])) * 32767), true);
  return buf;
}
