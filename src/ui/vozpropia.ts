// La voz propia de Ganita: piezas grabadas que se unen y se tocan en un elemento <audio>. iOS trata ese elemento
// como un video de YouTube y lo deja sonar con el teléfono en silencio; la voz del sistema, en cambio, obedece al
// interruptor (WebKit 252746) y no hay forma de pedirle lo contrario desde una página.
import { VOICE_HZ, cutPiece, joinPieces, readPack, wav16, type VoicePack } from "../core/audio";
import { pieces } from "../core/piezas";

export type OwnVoice = "dora" | "alex";
export const OWN_VOICES: { id: OwnVoice; name: string; url: string }[] = [
  { id: "dora", name: "Dora", url: new URL("../content/voz/dora.bin", import.meta.url).href },
  { id: "alex", name: "Alex", url: new URL("../content/voz/alex.bin", import.meta.url).href },
];

/** Las voces viven en su propia caché: publicar una versión nueva de la app no obliga a bajarlas de nuevo (ver sw.js). */
const CACHE = "ganita-voz";

interface Loaded { pack: VoicePack; cut: Map<string, Promise<Float32Array>> }
const loading = new Map<OwnVoice, Promise<Loaded>>();
const ready = new Set<OwnVoice>();
export const ownReady = (id: OwnVoice) => ready.has(id);

async function download(url: string): Promise<ArrayBuffer> {
  const cache = typeof caches === "undefined" ? null : await caches.open(CACHE).catch(() => null);
  const hit = await cache?.match(url).catch(() => undefined);
  if (hit) return hit.arrayBuffer();
  const res = await fetch(url);
  if (!res.ok) throw new Error(`voz: ${res.status}`);
  const buf = await res.arrayBuffer();
  if (cache) {
    try {
      await cache.put(url, new Response(buf.slice(0)));
      // versiones anteriores de las voces: ya no las pide nadie
      const mine = new Set(OWN_VOICES.map((v) => v.url));
      for (const k of await cache.keys()) if (!mine.has(k.url)) await cache.delete(k);
    } catch { /* sin espacio: se baja de nuevo la próxima vez */ }
  }
  return buf;
}

/** Baja la voz (una vez) y la deja lista. Si falla, el próximo intento parte de cero. */
export function loadOwn(id: OwnVoice): Promise<Loaded> {
  let p = loading.get(id);
  if (!p) {
    p = download(OWN_VOICES.find((v) => v.id === id)!.url).then((buf) => { ready.add(id); return { pack: readPack(buf), cut: new Map() }; });
    p.catch(() => loading.delete(id));
    loading.set(id, p);
  }
  return p;
}

let decoder: BaseAudioContext | null = null;
function decode(mp3: ArrayBuffer): Promise<Float32Array> {
  decoder ??= new OfflineAudioContext(1, 1, VOICE_HZ);
  return decoder.decodeAudioData(mp3).then((b) => b.getChannelData(0));
}

/** Silencio al comienzo: iOS se come los primeros instantes al partir. */
const LEAD = 0.12 * VOICE_HZ;

/** Lo más que una frase espera a que baje la voz (primera vez, con mala señal). Después habla la del sistema. */
const LOAD_WAIT_MS = 12_000;
const tooSlow = () => new Promise<never>((_, no) => setTimeout(() => no(new Error("voz: tarda mucho")), LOAD_WAIT_MS));

/** La frase en audio, o null si le falta alguna pieza. */
async function compose(id: OwnVoice, text: string): Promise<{ wav: ArrayBuffer; seconds: number } | null> {
  const { pack, cut } = await (ready.has(id) ? loadOwn(id) : Promise.race([loadOwn(id), tooSlow()]));
  const ps = pieces(text);
  if (!ps.length || ps.some((p) => !pack.index[p.key])) return null;
  const parts = await Promise.all(ps.map(async ({ key, gap }) => {
    let c = cut.get(key);
    if (!c) { c = decode(pack.mp3(key)).then((d) => cutPiece(d, pack.index[key])); cut.set(key, c); c.catch(() => cut.delete(key)); }
    return { pcm: await c, gap };
  }));
  const voice = joinPieces(parts);
  const pcm = new Float32Array(LEAD + voice.length);
  pcm.set(voice, LEAD);
  return { wav: wav16(pcm), seconds: pcm.length / VOICE_HZ };
}

let player: HTMLAudioElement | null = null;
let url = "";
function setSource(wav: ArrayBuffer): HTMLAudioElement {
  player ??= new Audio();
  player.setAttribute("x-webkit-airplay", "deny");
  if (url) URL.revokeObjectURL(url);
  url = URL.createObjectURL(new Blob([wav], { type: "audio/wav" }));
  player.src = url;
  return player;
}

/** Dentro de un toque: toca un instante mudo, y desde ahí iOS deja que el mismo elemento suene solo. */
export function primeOwn() {
  if (typeof Audio === "undefined" || busy) return;
  try { void setSource(wav16(new Float32Array(VOICE_HZ / 20))).play().catch(() => { /* lo corta la frase que viene */ }); } catch { /* nada */ }
}

let busy = false;
/** Cambia al cortar: las frases en fila de antes ya no se dicen. */
let turn = 0;
let queue: Promise<unknown> = Promise.resolve();
let cutShort: (() => void) | null = null;

export const ownBusy = () => busy;

export function stopOwn() {
  turn++;
  queue = Promise.resolve();
  busy = false;
  try { player?.pause(); } catch { /* nada */ }
  cutShort?.();
  cutShort = null;
}

/** "end" la dijo o se cortó a propósito · "missing" no pudo armarla (sin descarga o sin pieza) · "error" no sonó. */
export type OwnResult = "end" | "missing" | "error";

/** Dice la frase después de lo que esté en fila. */
export function speakOwn(id: OwnVoice, text: string, rate: number): Promise<OwnResult> {
  const mine = turn;
  const run = queue.then(async (): Promise<OwnResult> => {
    if (mine !== turn) return "end";
    busy = true;
    try {
      const audio = await compose(id, text).catch(() => null);
      if (mine !== turn) return "end";
      if (!audio) return "missing";
      return await play(audio, rate);
    } finally {
      if (mine === turn) busy = false;
    }
  });
  queue = run;
  return run;
}

function play({ wav, seconds }: { wav: ArrayBuffer; seconds: number }, rate: number): Promise<OwnResult> {
  return new Promise((resolve) => {
    const el = setSource(wav);
    const finish = (r: OwnResult) => {
      clearTimeout(guard);
      el.onended = el.onerror = null;
      if (cutShort === stop) cutShort = null;
      resolve(r);
    };
    const stop = () => finish("end");
    cutShort = stop;
    // si algo externo lo detiene (una llamada), la ronda no se queda esperando
    const guard = setTimeout(() => finish(el.currentTime > 0 ? "end" : "error"), (seconds / rate) * 1000 + 2500);
    el.onended = () => finish("end");
    el.onerror = () => finish("error");
    // cargar una fuente vuelve a la velocidad por defecto: se fijan las dos. El tono no cambia
    el.preservesPitch = true;
    el.defaultPlaybackRate = rate;
    el.playbackRate = rate;
    el.play().catch(() => finish("error"));
  });
}
