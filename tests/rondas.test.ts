// Salir a medias de Bajo presión y de Conversación: el puntaje queda guardado con cada respuesta.
import { describe, expect, it } from "vitest";
import {
  SCENES, TALK_ROUND_KEY, TALK_SCENES, TALK_TURNS, cleanTalk, loadTalk, openTalkToday, saveTalk, talkAt, talkKey, talkLast, talkLastIds, talkRound, talkScore, transcript,
  type OpenTalk, type TalkAnswer,
} from "../src/core/conversa";
import { factStrategy, factsOfTier } from "../src/core/facts";
import {
  HOLD_FOR, nextPressure, pressureBest, pressureKey, pressureLast, pressureStart, pressureStep,
  type Held, type PressureDeps, type PressureItem,
} from "../src/core/presion";
import { rng } from "../src/core/session";
import { putRound } from "../src/core/sesion";
import { DAY } from "../src/core/srs";
import { STORAGE_KEY, TALK_OPEN_KEY, appendLog, cleanLogEntry, dayKey, emptyProgress, type LogEntry, type Progress } from "../src/core/storage";

const T0 = new Date(2026, 11, 22, 12).getTime();
const pr = (at: number, a: number): LogEntry => ({ at, key: pressureKey("tablas"), a, b: a, ms: at - T0, ok: a > 0, mode: "presion" });

describe("el puntaje de la ronda se guarda con cada respuesta", () => {
  /** Juega respuestas de Bajo presión como lo hace la app: la pregunta y después la ronda puesta al día. */
  const play = (p0: Progress, oks: boolean[], finish: boolean, from = T0) => {
    let p = p0, s = pressureStart(), prev: number | null = null;
    oks.forEach((ok, k) => {
      const at = from + (k + 1) * 1000;
      s = pressureStep(s, ok);
      p = { ...p, log: appendLog(p.log, { at, key: "pr:f:7x8", a: 7, b: 8, ms: 900, ok, mode: "presion" }) };
      p = putRound(p, pr(at, s.score), prev, finish && k === oks.length - 1);
      prev = at;
    });
    return p;
  };
  const rounds = (p: Progress) => p.log.filter((e) => e.key === pressureKey("tablas"));

  it("dejar la ronda en cualquier punto deja su puntaje, una sola vez", () => {
    const p = play(emptyProgress(T0), [true, true, false, true], false);
    expect(rounds(p)).toHaveLength(1);
    expect(pressureLast(p.log, "tablas")).toBe(3);
    expect(pressureBest(p.log, "tablas")).toBe(3);
    expect(p.log).toHaveLength(5); // 4 preguntas + 1 ronda
  });
  it("no toca las rondas anteriores ni el récord", () => {
    const before = play(emptyProgress(T0), [true, true, true, true], true);
    const p = play(before, [true, false], false, T0 + 60_000);
    expect(rounds(p).map((e) => e.a)).toEqual([4, 1]);
    expect(pressureBest(p.log, "tablas")).toBe(4);
  });
  it("el día cuenta desde la primera respuesta; la sesión, solo al terminar, y una vez", () => {
    const half = play(emptyProgress(T0), [true, true], false);
    expect(half.stats).toMatchObject({ days: [dayKey(T0)], sessions: 0 });
    expect(play(emptyProgress(T0), [true, true, false], true).stats).toMatchObject({ days: [dayKey(T0)], sessions: 1 });
  });
  it("no muta y la entrada es válida para el registro v2", () => {
    const p0 = play(emptyProgress(T0), [true], false), copy = structuredClone(p0);
    putRound(p0, pr(T0 + 5000, 2), T0 + 1000, false);
    expect(p0).toEqual(copy);
    expect(rounds(p0).every((e) => cleanLogEntry(e))).toBe(true);
  });
  it("una ronda dejada sin aciertos no es récord", () => {
    expect(pressureBest(play(emptyProgress(T0), [false], false).log, "tablas")).toBeNull();
  });
});

describe("pausar Bajo presión no sirve para esquivar una pregunta", () => {
  const deps: PressureDeps = {
    set: "tablas", facts: factsOfTier("A1"), factGoal: () => 1500, lessons: [], generate: () => { throw new Error("sin técnicas"); }, lessonGoal: () => 5000,
    factSteps: (f) => factStrategy({ a: f.a, b: f.b }).steps,
  };
  it("la que quedó en pausa vuelve después de otras, una vez y sin repetirse entremedio", () => {
    for (let seed = 1; seed <= 200; seed++) {
      const rand = rng(seed);
      const recent: string[] = [];
      let held: Held[] = [];
      const ask = () => { const r = nextPressure(deps, rand, recent, held); held = r.held; recent.push(r.item.key); return r.item; };
      ask(); ask();
      const left: PressureItem = ask();
      held = [...held, { item: left, wait: HOLD_FOR }];
      const after = Array.from({ length: HOLD_FOR + 1 }, ask);
      expect(after[HOLD_FOR]).toBe(left);
      expect(after.slice(0, HOLD_FOR).map((x) => x.key)).not.toContain(left.key);
      expect(held).toEqual([]);
    }
  });
  it("pausar varias veces seguidas las devuelve todas", () => {
    const rand = rng(3);
    const recent: string[] = [];
    let held: Held[] = [];
    const ask = () => { const r = nextPressure(deps, rand, recent, held); held = r.held; recent.push(r.item.key); return r.item; };
    const left = [ask()];
    held = [...held, { item: left[0], wait: HOLD_FOR }];
    left.push(ask());
    held = [...held, { item: left[1], wait: HOLD_FOR }];
    const next = Array.from({ length: 8 }, ask);
    for (const x of left) expect(next.filter((y) => y === x)).toHaveLength(1);
  });
});

describe("Conversación a medias", () => {
  const today = dayKey(T0);
  const round = talkRound(SCENES, rng(7));
  const answer = (n: number, ok = true): TalkAnswer => {
    const s = round[Math.floor(n / TALK_TURNS)];
    const t = s.turns[n % TALK_TURNS];
    return { scene: s.scene.id, k: n % TALK_TURNS, verdict: ok ? "exact" : "skip", ms: 4000 + n * 1000, said: ok ? String(t.answer) : "No sé" };
  };
  const open = (n: number): OpenTalk => ({
    day: today, at: T0, ms: 60_000, scenes: round.map((s) => ({ id: s.scene.id, turns: s.turns })), results: Array.from({ length: n }, (_, k) => answer(k)),
  });

  it("se sigue en la pregunta que faltaba", () => {
    expect(talkAt(0)).toEqual({ si: 0, ti: 0 });
    expect(talkAt(2)).toEqual({ si: 0, ti: 2 });
    expect(talkAt(3)).toEqual({ si: 1, ti: 0 });
    expect(talkAt(8)).toEqual({ si: 2, ti: 2 });
  });
  it("lo guardado se lee idéntico, con las mismas cifras, y nunca toca el progreso", () => {
    const m = new Map<string, string>([[STORAGE_KEY, "intacto"]]);
    const kv = { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) };
    for (let seed = 0; seed < 100; seed++) {
      const r = talkRound(SCENES, rng(seed));
      const o: OpenTalk = { ...open(0), scenes: r.map((s) => ({ id: s.scene.id, turns: s.turns })), results: [{ ...answer(0), scene: r[0].scene.id }] };
      saveTalk(o, kv);
      expect(loadTalk(kv)).toEqual(o);
    }
    saveTalk(null, kv);
    expect(m.has(TALK_OPEN_KEY)).toBe(false);
    m.set(TALK_OPEN_KEY, "{roto");
    expect(loadTalk(kv)).toBeNull();
    expect(m.get(STORAGE_KEY)).toBe("intacto");
  });
  it("descarta lo que no se puede seguir", () => {
    const o = open(4);
    expect(cleanTalk(o)).toEqual(o);
    expect(cleanTalk(open(TALK_SCENES * TALK_TURNS))).toBeNull(); // ya estaba completa
    expect(cleanTalk(open(0))).toBeNull(); // nada respondido
    expect(cleanTalk({ ...o, scenes: [{ id: "no-existe", turns: o.scenes[0].turns }, ...o.scenes.slice(1)] })).toBeNull();
    expect(cleanTalk({ ...o, scenes: [{ ...o.scenes[0], turns: o.scenes[0].turns.slice(1) }, ...o.scenes.slice(1)] })).toBeNull();
    expect(cleanTalk({ ...o, scenes: [{ ...o.scenes[0], turns: [{ text: "?" }, {}, {}] }, ...o.scenes.slice(1)] })).toBeNull();
    expect(cleanTalk({ ...o, results: [{ ...o.results[0], verdict: "otra" }] })).toBeNull();
    expect(cleanTalk({ ...o, results: [o.results[1]] })).toBeNull(); // fuera de orden
    expect(cleanTalk(null)).toBeNull();
  });
  it("la de ayer no se arrastra", () => {
    expect(openTalkToday(open(4), T0)).not.toBeNull();
    expect(openTalkToday(open(4), T0 + DAY)).toBeNull();
    expect(openTalkToday(null, T0)).toBeNull();
  });
  it("la transcripción se rearma igual: pregunta, respuesta y reacción, con el cierre al final de la escena", () => {
    const two = transcript(round[0], [answer(0), answer(1, false)], 0);
    expect(two.map((m) => m.from)).toEqual(["them", "me", "them", "them", "me", "them"]);
    expect(two[0].text).toBe(round[0].turns[0].text);
    expect(two[4]).toMatchObject({ text: "No sé", verdict: "skip" });
    const all = transcript(round[0], [answer(0), answer(1), answer(2)], 0);
    expect(all).toHaveLength(9);
    expect(all[8].text).toContain("Gracias, con eso cerramos.");
    expect(two[5].text).not.toContain("Gracias");
    expect(transcript(round[0], [], 0)).toEqual([]);
  });
  it("el puntaje va al día y al seguir se reemplaza, sin contar dos rondas", () => {
    let p = emptyProgress(T0);
    let prev: number | null = null;
    const rs: TalkAnswer[] = [];
    for (let n = 0; n < TALK_SCENES * TALK_TURNS; n++) {
      const r = answer(n, n !== 4);
      rs.push(r);
      const at = T0 + (n + 1) * 10_000;
      p = { ...p, log: appendLog(p.log, { at, key: talkKey(r.scene, r.k), a: 0, b: 0, answer: 1, ms: r.ms, ok: n !== 4, mode: "conversa" }) };
      const s = talkScore(rs);
      p = putRound(p, { at, key: TALK_ROUND_KEY, a: s.ok, b: s.onTime, answer: s.total, ms: 1, ok: s.ok > 0, mode: "conversa" }, prev, n === 8);
      prev = at;
      expect(talkLast(p.log)).toEqual(s);
      expect(talkLastIds(p.log).sort()).toEqual([...new Set(rs.map((x) => x.scene))].sort());
    }
    // 4 s, 5 s … 12 s: a tiempo hasta 10 s (7), menos la que no se supo
    expect(talkLast(p.log)).toEqual({ ok: 8, onTime: 6, total: 9 });
    expect(p.log.filter((e) => e.key === TALK_ROUND_KEY)).toHaveLength(1);
    expect(p.stats.sessions).toBe(1);
  });
});
