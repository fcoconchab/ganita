import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { SKILL_PROBLEMS, buildDaily, skillKey } from "./core/daily";
import { FACT_BY_ID, factStrategy, factsOfTier, fmt, tierOf, type Fact, type TierId } from "./core/facts";
import { EAR_ROUND, earRound, guardaPhrase } from "./core/oido";
import { pressureKey, pressureReady, type PressureDeps, type PressureSet } from "./core/presion";
import { EarIntro } from "./screens/EarIntro";
import { Pressure } from "./screens/Pressure";
import { Talk } from "./screens/Talk";
import { Simulacro } from "./screens/Simulacro";
import { SIM_KEY, SIM_ON_TIME_MS, buildSim, estKey, estOff, estTotal, loadSim, openSimToday, saveSim, type Sim } from "./core/simulacro";
import { verdictOk } from "./core/conversa";
import { RUTA_BY_ID } from "./content/rutas";
import { Boleta } from "./screens/Boleta";
import { Calibra } from "./screens/Calibra";
import { calEntry } from "./core/calibra";
import { TALK_ROUND_KEY, loadTalk, openTalkToday, saveTalk, talkLastIds, talkScore } from "./core/conversa";
import { RANK_ORDER, median, rankOf } from "./core/mastery";
import { buildDiagnostic, openTiers, rng, type Items, type Question } from "./core/session";
import { loadOpen, nextOpen, openToday, putRound, recordAnswer, saveOpen, withDay, type SessionMark } from "./core/sesion";
import { newItem } from "./core/srs";
import { mergeProgress } from "./core/backup";
import { appendLog, canUndo, clearUndo, dayKey, load, loadUndo, save, saveUndo, type LogEntry, type Progress, type RouteGoal, type Settings as SettingsT } from "./core/storage";
import { CHILE_LESSON_IDS, LESSONS } from "./content/lessons";
import { VISUALS } from "./content/lessons/visuals";
import { CONFUSES, META, TREES, longRouteOf } from "./content/learn";
import { routeRound, type RouteDeps } from "./core/route";
import { PAPER_ROUND, paperKey, paperRound } from "./core/papel";
import { PaperIntro } from "./screens/PaperIntro";
import { lessonLadder, pizarraLevel, reviewSkill } from "./core/ladder";
import { GUARDA_MAX, GUARDA_PASS, GUARDA_PEEK_MS, GUARDA_ROUNDS, guardaKey, guardaLevel, guardaRound, masked } from "./core/guarda";
import { FACT_DRILL, factDrill, factDrillKey } from "./core/respaldo";
import { TechniqueSheet } from "./screens/TechniqueSheet";
import { GENERATORS, problemExtras, problemId } from "./core/generators";
import { KEYED_LESSONS } from "./core/memoria";
import { VERIFICAR_LESSONS } from "./core/verificar";
import { DIARIAS_KEYED } from "./core/diarias";
import { FORMA_KEYED } from "./core/forma";
import { MAGICO_LESSONS, PATH_KEY, PATH_MAX_MISS } from "./core/magico";
import { REHEARSAL_COUNT, SHOW_BY_ID, showGoal, showKey, showMeta, showUnit, type ShowId } from "./core/shows";
import { Arsenal } from "./screens/Arsenal";
import { CasePlayer } from "./screens/CasePlayer";
import { CASE_BY_ID, bestCaseMs, caseKey, type CaseDef, type CaseGrade } from "./core/casos";
import { Mundo, ROUND_COUNT } from "./screens/Mundo";
import { useRates } from "./ui/rates";
import { FactSheet, type FactPractice } from "./screens/FactSheet";
import { Learn } from "./screens/Learn";
import { LessonPlayer } from "./screens/LessonPlayer";
import { AlDia, type AlDiaReport } from "./screens/AlDia";
import { Medir, type MedirReport } from "./screens/Medir";
import { Ruta } from "./screens/Ruta";
import { applyRecall, refreshed, toRefresh } from "./core/aldia";
import { applyVerdict, goesBack, isShort } from "./core/medir";
import { Settings } from "./screens/Settings";
import { DateStage } from "./screens/DateStage";
import { HiddenStage } from "./screens/HiddenStage";
import { MagicStage } from "./screens/MagicStage";
import { MagicPathStage } from "./screens/MagicPathStage";
import { ShowStage } from "./screens/ShowStage";
import { Shows } from "./screens/Shows";
import { Summary } from "./screens/Summary";
import { Times } from "./screens/Times";
import { Today } from "./screens/Today";
import { TuCuenta } from "./screens/TuCuenta";
import { Drill, earDrill, markOf, type DrillMode, type DrillQuestion, type DrillResult } from "./ui/Drill";
import { IconCheck, IconCoin, IconGrid, IconPath, IconSpark, IconToday } from "./ui/icons";
import { setHaptics } from "./ui/haptics";
import { setSound } from "./ui/sound";
import { useVisibility } from "./ui/useVisibility";
import { applyTheme, onSystemThemeChange } from "./ui/theme";

type Tab = "hoy" | "arsenal" | "aprender" | "shows" | "mundo";
type SummaryView = Extract<View, { type: "summary" }>;
/** el simulacro de entrevista; con `done` se vuelve a la evaluación de uno terminado */
type SimView = { type: "simulacro"; done?: Sim };
type FactView = { type: "fact"; id: string; was?: { ok: boolean; ms: number }; practice?: FactPractice; from: SummaryView | { type: "tabs" } | { type: "cuenta" } | SimView };
/** La sesión del día: lo que ya venía respondido (si se sigue una a medias) y el total de preguntas. */
type Daily = { prev: SessionMark[]; total: number };
type View =
  | { type: "tabs" }
  | { type: "drill"; title: string; mode: DrillMode; questions: DrillQuestion[]; fastMs: number; note?: string; before: Items; daily?: Daily; lessons?: Progress["lessons"] }
  | { type: "summary"; title: string; results: DrillResult[]; fastMs: number; note?: string; before: Items; practiced?: Record<string, FactPractice>; focus?: string }
  /** ficha de un hecho: desde "Para repasar" (con `was`, cómo salió) o desde una celda del Arsenal; `from` es adonde se vuelve */
  | FactView
  | { type: "fact-drill"; questions: DrillQuestion[]; sheet: FactView }
  | { type: "lesson"; id: string; from: "tabs" | "technique" | "back"; back?: View }
  | { type: "technique"; id: string; back?: View }
  | { type: "stage"; id: ShowId }
  /** cuadrado mágico: ensayo del cuadrado entero y las 3 vueltas del recorrido */
  | { type: "magic"; run: "ensayo" | "recorrido" }
  | { type: "case"; id: string; from: Tab; back?: View }
  /** la ruta de una meta: mirarla no la elige */
  | { type: "ruta"; goal: RouteGoal }
  /** Lo que ya sabes: medir las técnicas que siguen; con `done` se vuelve al resultado */
  | { type: "medir"; goal: RouteGoal; run: number; from: "hoy" | "ruta"; done?: MedirReport }
  /** Ponte al día: volver a medir lo aprendido; con `done` se vuelve al resultado */
  | { type: "aldia"; run: number; done?: AlDiaReport }
  | { type: "paper" }
  | { type: "ear" }
  | { type: "pressure" }
  | { type: "talk" }
  | SimView
  /** juego de calibración; al salir se vuelve a la pestaña o ficha desde donde se abrió */
  | { type: "calibra"; back?: View }
  /** La boleta: sumar varios montos; al salir se vuelve a la pestaña o ficha desde donde se abrió */
  | { type: "boleta"; back?: View }
  /** Tu cuenta: la ruta más corta para una cuenta que escribes; recuerda lo escrito al volver de una ficha */
  | { type: "cuenta" }
  | { type: "settings" }
  | { type: "times" };

/** Pasos de respaldo de un hecho (tabla o potencia). */
const factSteps = (f: Fact) => (f.pow ? factStrategy(f) : factStrategy({ a: f.a, b: f.b })).steps;

const targetOf = (key: string) =>
  key.startsWith("s:") ? LESSONS.find((l) => skillKey(l.id) === key)?.targetMs ?? 4000
  : FACT_BY_ID[key] ? tierOf(FACT_BY_ID[key].tier).targetMs : 1500;

/** Nivel de pizarra de cada técnica según su peldaño (solo las que tienen parciales). */
type PzLevels = Record<string, 1 | 2 | 3 | null>;
const pzLevels = (p: Progress, now: number): PzLevels =>
  Object.fromEntries(LESSONS.map((l) => [l.id, pizarraLevel(lessonLadder(p, l, now).stage)]));

function toDrill(q: Question, pz: PzLevels = {}): DrillQuestion {
  if (q.key.startsWith("f:")) {
    const f = FACT_BY_ID[q.key];
    const s = f.pow ? factStrategy(f) : factStrategy({ a: q.a, b: q.b });
    return { ...q, steps: s.steps, stepsTitle: s.name };
  }
  const lesson = LESSONS.find((l) => skillKey(l.id) === q.key);
  return lesson ? skillDrill(q, lesson.id, pz[lesson.id] ?? null) : { ...q, stepsTitle: "El camino" };
}

/** Pregunta de una técnica en el repaso: sin etiqueta al preguntar; al acertar, la ruta; al fallar, el porqué. */
function skillDrill(q: Question, lessonId: string, pzLevel: 1 | 2 | 3 | null = null): DrillQuestion {
  const lesson = LESSONS.find((l) => l.id === lessonId)!;
  const why = lesson.steps.find((s) => s.type === "why");
  const Visual = why && "visual" in why ? VISUALS[why.visual] : undefined;
  const long = longRouteOf(lesson.id, q.a, q.b);
  return {
    ...q,
    stepsTitle: lesson.title,
    route: lesson.title,
    ...(long ? { longRoute: `${long.title} · ${long.steps[long.steps.length - 1]}` } : {}),
    ...(why && Visual ? { why: { title: why.title, body: why.body, node: <Visual /> } } : {}),
    ...(q.parts && pzLevel && !q.bonus ? { pizarra: { level: pzLevel, parts: q.parts } } : {}),
  };
}

/** Una ronda terminada: suma la sesión (el día y las respuestas ya se contaron de a una). */
const countSession = (p: Progress, at: number): Progress["stats"] => ({
  ...p.stats, days: withDay(p.stats.days, dayKey(at)), sessions: p.stats.sessions + 1,
});

/** Lo que dice el aviso al salir de una ronda a medias. */
const savedText = (rs: DrillResult[]) => {
  const skills = new Set(rs.filter((r) => r.key.startsWith("s:") && !r.retry && !r.bonus).map((r) => r.key)).size;
  const answers = rs.length === 1 ? "1 respuesta guardada" : `${rs.length} respuestas guardadas`;
  return { title: answers, sub: skills === 0 ? "Ya cuentan en tu avance" : skills === 1 ? "1 técnica repasada" : `${skills} técnicas repasadas` };
};

export default function App() {
  const [progress, setProgress] = useState<Progress>(() => load());
  const [tab, setTab] = useState<Tab>("hoy");
  const [view, setView] = useState<View>({ type: "tabs" });
  const [undo, setUndo] = useState(() => loadUndo());
  const { rates, state: ratesState, refresh: refreshRates } = useRates();
  const now = Date.now();
  // la sesión de hoy a medias (solo para que Hoy diga dónde quedaste) y el aviso al salir de una ronda
  const [openRaw, setOpen] = useState(() => loadOpen());
  const open = openToday(openRaw, now);
  useEffect(() => saveOpen(openRaw), [openRaw]);
  // la ronda de Conversación a medias, con sus cifras, para seguirla hoy en la misma pregunta
  const [talkRaw, setTalk] = useState(() => loadTalk());
  const talkOpen = openTalkToday(talkRaw, now);
  useEffect(() => saveTalk(talkRaw), [talkRaw]);
  // el simulacro de entrevista a medias, por partes terminadas
  const [simRaw, setSim] = useState(() => loadSim());
  const simOpen = openSimToday(simRaw, now);
  useEffect(() => saveSim(simRaw), [simRaw]);
  // al volver a la app después de horas o días, lo que venció se ve al tiro, sin tocar nada
  const [, wake] = useState(0);
  useVisibility(() => {}, () => wake((n) => n + 1));
  const [saved, setSaved] = useState<{ title: string; sub: string } | null>(null);
  useEffect(() => {
    if (!saved) return;
    const id = setTimeout(() => setSaved(null), 3400);
    return () => clearTimeout(id);
  }, [saved]);

  // cada pestaña recuerda hasta dónde bajaste: al volver de una ficha o un juego se sigue en el mismo lugar
  const scrolls = useRef<Partial<Record<Tab, number>>>({});
  const onTabs = view.type === "tabs";
  useLayoutEffect(() => {
    if (!onTabs) return;
    const el = document.querySelector<HTMLElement>(".app > .screen");
    if (!el) return;
    el.scrollTop = scrolls.current[tab] ?? 0;
    const keep = () => { scrolls.current[tab] = el.scrollTop; };
    el.addEventListener("scroll", keep, { passive: true });
    return () => el.removeEventListener("scroll", keep);
  }, [onTabs, tab]);
  /** Tocar la pestaña en la que ya estás sube al comienzo, como en iOS. */
  const goTab = (t: Tab) => {
    if (t === tab) document.querySelector(".app > .screen")?.scrollTo({ top: 0, behavior: "smooth" });
    else setTab(t);
  };

  useEffect(() => { save(progress); }, [progress]);
  useEffect(() => setSound(progress.settings.sound), [progress.settings.sound]);
  useEffect(() => setHaptics(progress.settings.haptics), [progress.settings.haptics]);
  useEffect(() => {
    const theme = progress.settings.theme;
    applyTheme(theme);
    return onSystemThemeChange(() => applyTheme(theme));
  }, [progress.settings.theme]);

  /** Cada respuesta queda guardada al instante: registro de tiempos y, si es un hecho, su repaso. */
  const onAnswer = useCallback((r: DrillResult) => {
    const at = Date.now();
    setProgress((p) => recordAnswer(p, r, at, targetOf(r.key)));
  }, []);

  /** Respuesta de una ronda: además califica la técnica con lo que va y suma el día y la respuesta. Salir no pierde nada. */
  const onRoundAnswer = (before: Items, daily?: Daily) => (r: DrillResult, results: DrillResult[]) => {
    const at = Date.now();
    const today = dayKey(at);
    const dayDone = progress.stats.days.includes(today);
    setProgress((p) => recordAnswer(p, r, at, targetOf(r.key), { before, results }));
    const marks = daily && [...daily.prev, ...results.filter((x) => !x.retry).map((x) => markOf(x, 1500))];
    setOpen((o) => nextOpen(o, today, dayDone, daily && marks ? { marks, total: daily.total } : undefined));
  };

  /** Una ronda terminada. Si no era la del día, la sesión de hoy a medias (si hay) sigue esperando. */
  const closeRound = (daily: boolean) => {
    const at = Date.now();
    setProgress((p) => ({ ...p, stats: countSession(p, at) }));
    setOpen((o) => (!daily && o?.marks.length ? o : null));
  };

  /**
   * Bajo presión y Conversación: el puntaje de la ronda, al día con cada respuesta. Devuelve el momento en que quedó
   * guardado, que la pantalla entrega la vez siguiente (`prev`) para reemplazarlo.
   */
  const keepRound = (e: Omit<LogEntry, "at">, prev: number | null, done: boolean): number => {
    const at = Date.now();
    const today = dayKey(at);
    const dayDone = progress.stats.days.includes(today);
    setProgress((p) => putRound(p, { at, ...e }, prev, done));
    setOpen((o) => (done ? (o?.marks.length ? o : null) : nextOpen(o, today, dayDone)));
    return at;
  };

  /** Un mini caso calificado. Dentro del simulacro la sesión la cuenta el simulacro. */
  const keepCase = (def: CaseDef, g: CaseGrade, paper: boolean, sessions = 1) => setProgress((p) => {
    const at = Date.now();
    return {
      ...p,
      log: appendLog(p.log, { at, key: caseKey(def.id, paper), a: g.stepsOk, b: g.total, ms: g.ms, ok: g.passed, mode: "caso" }),
      stats: { ...p.stats, days: withDay(p.stats.days, dayKey(at)), sessions: p.stats.sessions + sessions },
    };
  });

  const changeSettings = (s: Partial<SettingsT>) => setProgress((p) => ({ ...p, settings: { ...p.settings, ...s } }));

  const importBackup = (incoming: Progress) => {
    saveUndo(progress);
    setUndo(loadUndo());
    setProgress((p) => mergeProgress(p, incoming));
  };

  const undoImport = () => {
    const u = loadUndo();
    if (!u) return;
    // los ajustes se mantienen; se recupera todo lo demás tal como estaba antes de importar
    setProgress((p) => ({ ...u.progress, settings: p.settings }));
    setUndo(null);
    clearUndo();
  };

  const finish = (v: Extract<View, { type: "drill" }>) => (results: DrillResult[]) => {
    closeRound(!!v.daily);
    // técnicas dadas por sabidas que no salieron al confirmarlas (v.lessons: como estaban al empezar)
    const back = LESSONS.filter((l) => goesBack(v.lessons?.[l.id], v.before, skillKey(l.id), results)).map((l) => l.title);
    const backNote = back.length ? `${back.length === 1 ? back[0] : `${back.slice(0, -1).join(", ")} y ${back[back.length - 1]}`} ${back.length === 1 ? "vuelve a tu ruta: hoy no salió" : "vuelven a tu ruta: hoy no salieron"} como en la medición.` : undefined;
    setView({ type: "summary", title: v.title, results, fastMs: v.fastMs, note: [backNote, v.note].filter(Boolean).join(" ") || undefined, before: v.before });
  };

  /** Sesión del día. Si quedó a medias, sigue con las preguntas que faltaban, armadas de nuevo con lo que toca ahora. */
  const startDaily = () => {
    const t = Date.now();
    const pz = pzLevels(progress, t);
    const half = openToday(openRaw, t);
    const prev = half?.marks ?? [];
    const p = prev.length ? { ...progress, settings: { ...progress.settings, sessionLength: half!.total - prev.length } } : progress;
    const qs = buildDaily(p, LESSONS, t, t, CONFUSES).map((q) => toDrill(q, pz));
    // con la sesión de hoy ya hecha, una vuelta extra no se anota como pendiente si se deja
    const extra = !half && progress.stats.days.includes(dayKey(t));
    setView({
      type: "drill", title: "Sesión de hoy", mode: "review", questions: qs, fastMs: 1500, before: progress.items, lessons: progress.lessons,
      ...(extra ? {} : { daily: { prev, total: prev.length + qs.length } }),
    });
  };

  const startDiagnostic = (tier: TierId = "A1") => {
    const qs = buildDiagnostic(tier).map((q) => toDrill(q));
    setView({
      type: "drill", title: `Diagnóstico ${tier}`, mode: "diagnostic", questions: qs, fastMs: 1500, before: progress.items,
      note: "Los hechos lentos o con error quedan agendados para repasar primero. El mapa del Arsenal ya muestra tu punto de partida.",
    });
  };

  const practiceTier = (tier: TierId) => {
    const rand = rng(Date.now());
    const weak = [...factsOfTier(tier)]
      .map((f) => ({ f, r: RANK_ORDER.indexOf(rankOf(progress.items[f.id])), m: median(progress.items[f.id]?.history.slice(-3).map((h) => h.ms) ?? []) || 0, k: rand() }))
      .sort((a, b) => a.r - b.r || b.m - a.m || a.k - b.k)
      .slice(0, 20)
      .sort((a, b) => a.k - b.k)
      .map(({ f }) => {
        const flip = rand() < 0.5;
        const isNew = !progress.items[f.id]?.history.length;
        if (f.pow) return toDrill({ key: f.id, a: f.a, b: f.b, answer: f.answer, isNew, op: "^" });
        return toDrill({ key: f.id, a: flip ? f.b : f.a, b: flip ? f.a : f.b, answer: f.answer, isNew });
      });
    setView({ type: "drill", title: `Práctica ${tier}`, mode: "review", questions: weak, fastMs: targetOf(weak[0].key), before: progress.items });
  };

  /**
   * "Repasar ahora" desde la ficha: 5 problemas de la técnica con su ruta.
   * Si le toca repaso, cuenta como repaso (se califica una vez); si no, es práctica y no mueve el calendario.
   */
  const reviewTechnique = (id: string) => {
    const lesson = LESSONS.find((l) => l.id === id)!;
    const gen = GENERATORS[lesson.techniqueId];
    const st = progress.items[skillKey(id)];
    const due = !!progress.lessons[id] && (!st || st.due <= Date.now());
    const rand = rng(Date.now());
    const seen = new Set<string>();
    const qs: DrillQuestion[] = [];
    for (let k = 0; qs.length < SKILL_PROBLEMS + 2 && k < 200; k++) {
      const p = gen(rand);
      const pid = problemId(p);
      if (seen.has(pid)) continue;
      seen.add(pid);
      const key = due ? skillKey(id) : `l:${id}:${pid}`;
      const level = pizarraLevel(lessonLadder(progress, lesson, Date.now()).stage);
      qs.push(skillDrill({ key, a: p.a, b: p.b, answer: p.answer, op: p.op, isNew: false, steps: p.steps, ...problemExtras(p) }, id, level));
    }
    setView({
      type: "drill", title: lesson.title, mode: "review", questions: qs, fastMs: lesson.targetMs / 2, before: progress.items, lessons: progress.lessons,
      note: due ? "Contó como el repaso de hoy de esta técnica." : "Práctica extra: no cambia la fecha de su próximo repaso.",
    });
  };

  /**
   * "Practicar un poco" desde la ficha de un hecho: el hecho 3 veces, entre otros del mismo respaldo.
   * Acabas de ver la respuesta, así que es práctica: claves propias, sin mover el repaso ni el rango.
   */
  const practiceFact = (sheet: FactView) => {
    const questions = factDrill(sheet.id, progress.items, rng(Date.now())).map(({ id, ...q }): DrillQuestion => {
      const s = factStrategy(FACT_BY_ID[id]);
      return { ...q, key: factDrillKey(id), steps: s.steps, stepsTitle: s.name, scaffold: <>{s.steps[0]}</>, scaffoldHidden: true };
    });
    setView({ type: "fact-drill", questions, sheet });
  };

  /**
   * Ronda Chile: escenarios mezclados de las lecciones de Mundo real ya aprendidas, nunca dos seguidas de la misma.
   * Es práctica: no mueve el calendario de repasos (claves l:…).
   */
  const startRound = () => {
    const ids = CHILE_LESSON_IDS.filter((id) => progress.lessons[id]);
    if (!ids.length) return;
    const rand = rng(Date.now());
    const t = Date.now();
    const seen = new Set<string>();
    const qs: DrillQuestion[] = [];
    let prev = "";
    for (let k = 0; qs.length < ROUND_COUNT && k < 400; k++) {
      const pool = ids.length > 1 ? ids.filter((x) => x !== prev) : ids;
      const id = pool[Math.floor(rand() * pool.length)];
      const lesson = LESSONS.find((l) => l.id === id)!;
      const p = GENERATORS[lesson.techniqueId](rand);
      const pid = `${id}:${problemId(p)}`;
      if (seen.has(pid)) continue;
      seen.add(pid);
      prev = id;
      const level = pizarraLevel(lessonLadder(progress, lesson, t).stage);
      qs.push(skillDrill({ key: `l:${pid}`, a: p.a, b: p.b, answer: p.answer, op: p.op, isNew: false, steps: p.steps, ...problemExtras(p) }, id, level));
    }
    setView({ type: "drill", title: "Ronda Chile", mode: "review", questions: qs, fastMs: 4000, before: progress.items, note: "Práctica con contexto: no cambia la fecha de tus repasos." });
  };

  /** Elige la ruta: 10 problemas de lo aprendido; primero la técnica, después la cuenta. No cambia los repasos. */
  const startRoute = () => {
    const rand = rng(Date.now());
    const byId = (id: string) => LESSONS.find((l) => l.id === id)!;
    const deps: RouteDeps = {
      trees: TREES, opOf: (id) => META[id].op, confuses: CONFUSES, title: (id) => byId(id).title,
      generate: (id, r) => GENERATORS[byId(id).techniqueId](r),
    };
    const qs: DrillQuestion[] = routeRound((id) => !!progress.lessons[id], deps, rand).map((q) => {
      const p = q.problem;
      return {
        key: `l:${q.from}:${problemId(p)}`, a: p.a, b: p.b, answer: p.answer, op: p.op, steps: p.steps,
        stepsTitle: q.options[q.correct].label, ...problemExtras(p),
        choose: { options: q.options.map((o) => ({ label: o.label, lesson: o.lesson })), correct: q.correct, why: q.why },
      };
    });
    setView({ type: "drill", title: "Elige la ruta", mode: "ruta", questions: qs, fastMs: 4000, before: progress.items, note: "Antes de la ruta, la precisión: lo que mueve la respuesta menos de 2% se redondea o se ignora. Práctica: no cambia la fecha de tus repasos." });
  };

  /** Papel rápido: 8 cuentas largas con metas y registro propios (modo "papel"). */
  const startPaper = () => {
    const rand = rng(Date.now());
    const qs: DrillQuestion[] = paperRound(rand).map(({ kind, problem: p }) => ({
      key: paperKey(kind), a: p.a, b: p.b, answer: p.answer, op: p.op, steps: p.steps, stepsTitle: "En la hoja", ...problemExtras(p),
    }));
    setView({ type: "drill", title: `Papel rápido · ${PAPER_ROUND} cuentas`, mode: "papel", questions: qs, fastMs: 30_000, before: progress.items, note: "Con papel: tiempos aparte, no se mezclan con los de cabeza ni cambian tus repasos." });
  };

  /** Guarda y calcula: 10 rondas al nivel actual. Queda en el registro con modo "guarda". */
  const startGuarda = () => {
    const d = guardaLevel(progress.log);
    const rand = rng(Date.now());
    const qs: DrillQuestion[] = Array.from({ length: GUARDA_ROUNDS }, () => {
      const r = guardaRound(rand, d);
      return {
        key: guardaKey(d), a: r.n, b: 0, answer: r.answer, op: "→", steps: r.steps, stepsTitle: "Lo que guardaste",
        display: { parts: [masked(r.n), { op: r.opText.split(" ")[0] }, r.opText.split(" ").slice(1).join(" ")], ask: "Al número que viste" },
        peek: { text: fmt(r.n), ms: GUARDA_PEEK_MS, label: "Mira y guarda" },
        skipLabel: "Se me fue",
      };
    });
    setView({
      type: "drill", title: `Guarda y calcula · ${d} cifras`, mode: "guarda", questions: qs, fastMs: 3000, before: progress.items,
      note: d < GUARDA_MAX ? `Con ${GUARDA_PASS} de ${GUARDA_ROUNDS} bien en tus últimas ${GUARDA_ROUNDS} rondas subes a ${d + 1} cifras.` : "Estás en el nivel máximo: 7 cifras.",
    });
  };

  /** Hechos de los niveles abiertos (o ya empezados) del Arsenal y lecciones aprendidas: el material de los modos (4·1). */
  const modeMaterial = () => ({
    facts: openTiers(progress.items).flatMap((t) => factsOfTier(t)),
    lessons: LESSONS.filter((l) => progress.lessons[l.id] && GENERATORS[l.techniqueId] && !KEYED_LESSONS.includes(l.id) && !VERIFICAR_LESSONS.includes(l.id) && !MAGICO_LESSONS.includes(l.id) && !DIARIAS_KEYED.includes(l.id) && !FORMA_KEYED.includes(l.id)).map((l) => l.id),
  });
  const lessonById = (id: string) => LESSONS.find((l) => l.id === id)!;

  /** De oído: 10 problemas dichos por la voz, de tablas y técnicas aprendidas. Práctica (modo "oido"). */
  const startEarRound = () => {
    const m = modeMaterial();
    const rand = rng(Date.now());
    const qs: DrillQuestion[] = earRound({
      facts: m.facts, lessons: m.lessons, factSteps,
      generate: (id, r) => GENERATORS[lessonById(id).techniqueId](r), title: (id) => lessonById(id).title,
    }, rand).map(earDrill);
    setView({
      type: "drill", title: `De oído · ${EAR_ROUND} problemas`, mode: "oido", questions: qs, fastMs: 2500, before: progress.items,
      note: "Práctica de oído: no cambia la fecha de tus repasos. Al fallar se ve lo que se dijo.",
    });
  };

  /** Guarda de oído: la cifra se dice y no se ve nunca. Nivel propio (claves go:N). */
  const startEarGuarda = () => {
    const d = guardaLevel(progress.log, true);
    const rand = rng(Date.now());
    const qs: DrillQuestion[] = Array.from({ length: GUARDA_ROUNDS }, () => {
      const r = guardaRound(rand, d);
      return {
        key: guardaKey(d, true), a: r.n, b: 0, answer: r.answer, op: "→", steps: r.steps, stepsTitle: "Lo que escuchaste",
        display: { parts: [masked(r.n), { op: r.opText.split(" ")[0] }, r.opText.split(" ").slice(1).join(" ")], ask: "A la cifra que escuchaste" },
        ear: { text: guardaPhrase(r), showDisplay: true },
        skipLabel: "Se me fue",
      };
    });
    setView({
      type: "drill", title: `Guarda de oído · ${d} cifras`, mode: "oido", questions: qs, fastMs: 3000, before: progress.items,
      note: d < GUARDA_MAX ? `Con ${GUARDA_PASS} de ${GUARDA_ROUNDS} bien en tus últimas ${GUARDA_ROUNDS} rondas subes a ${d + 1} cifras.` : "Estás en el nivel máximo: 7 cifras.",
    });
  };

  /** Bajo presión: lo que puede tocar cada conjunto (null si todavía no se puede jugar). */
  const pressureDeps = (set: PressureSet): PressureDeps | null => {
    const m = modeMaterial();
    if (!pressureReady(set, m.facts.length, m.lessons.length)) return null;
    return {
      set, facts: m.facts, factGoal: (f) => tierOf(f.tier).targetMs, lessons: set === "todo" ? m.lessons : [], factSteps,
      generate: (id, r) => GENERATORS[lessonById(id).techniqueId](r), lessonGoal: (id) => lessonById(id).targetMs,
    };
  };

  /** Ensayo de un show: 5 raíces con reloj, sin reintentos. Queda en el registro con modo "show". */
  const rehearse = (id: ShowId) => {
    if (id === "magico") { setView({ type: "magic", run: "ensayo" }); return; }
    const show = showMeta(id);
    const gen = GENERATORS[show.techniqueId];
    const rand = rng(Date.now());
    const seen = new Set<string>();
    const qs: DrillQuestion[] = [];
    for (let k = 0; qs.length < REHEARSAL_COUNT && k < 200; k++) {
      const p = gen(rand);
      const pid = problemId(p);
      if (seen.has(pid)) continue;
      seen.add(pid);
      qs.push({ key: showKey(id, pid), a: p.a, b: p.b, op: p.op, answer: p.answer, steps: p.steps, stepsTitle: "El camino", ...(p.display ? { display: p.display } : {}), ...(p.keys ? { keys: p.keys } : {}) });
    }
    const goal = showGoal(id);
    setView({
      type: "drill", title: `Ensayo · ${show.title}`, mode: "show", questions: qs, fastMs: goal, before: progress.items,
      note: `Meta de show: bajo ${goal / 1000} segundos por ${showUnit(id)}. Tu récord queda en la pestaña Shows.`,
    });
  };

  if (view.type === "stage") {
    return (
      <div className="app">
        {view.id === "fecha"
          ? <DateStage onExit={() => { setView({ type: "tabs" }); setTab("shows"); }} />
          : view.id === "escondido"
          ? <HiddenStage onExit={() => { setView({ type: "tabs" }); setTab("shows"); }} />
          : view.id === "magico"
          ? <MagicStage mode="vivo" onPath={() => setView({ type: "magic", run: "recorrido" })} onExit={() => { setView({ type: "tabs" }); setTab("shows"); }} />
          : <ShowStage show={SHOW_BY_ID[view.id]} onExit={() => { setView({ type: "tabs" }); setTab("shows"); }} />}
      </div>
    );
  }

  if (view.type === "magic") {
    const exit = () => { setView({ type: "tabs" }); setTab("shows"); };
    const logShow = (key: string, a: number, b: number, ms: number, ok: boolean) => {
      const at = Date.now();
      setProgress((p) => ({ ...p, log: appendLog(p.log, { at, key, a, b, ms, ok, mode: "show" }) }));
    };
    return (
      <div className="app">
        {view.run === "recorrido"
          ? <MagicPathStage onDone={(r) => logShow(PATH_KEY, 16, r.miss, r.ms, r.miss <= PATH_MAX_MISS)} onRehearse={() => rehearse("magico")} onExit={exit} />
          : <MagicStage mode="ensayo" onResult={(r) => logShow(showKey("magico", String(r.n)), r.n, 16, r.ms, r.ok)} onPath={() => setView({ type: "magic", run: "recorrido" })} onExit={exit} />}
      </div>
    );
  }

  if (view.type === "ear") {
    return (
      <div className="app">
        <EarIntro
          progress={progress}
          learned={modeMaterial().lessons.length}
          onRound={startEarRound}
          onGuarda={startEarGuarda}
          onExit={() => { setView({ type: "tabs" }); setTab("hoy"); }}
        />
      </div>
    );
  }

  if (view.type === "pressure") {
    return (
      <div className="app">
        <Pressure
          progress={progress}
          depsOf={pressureDeps}
          onAnswer={onAnswer}
          onRound={(set, s, ms, prev, done) => keepRound({ key: pressureKey(set), a: s.score, b: s.bestStreak, ms, ok: s.score > 0, mode: "presion" }, prev, done)}
          onExit={() => { setView({ type: "tabs" }); setTab("hoy"); }}
        />
      </div>
    );
  }

  if (view.type === "talk") {
    return (
      <div className="app">
        <Talk
          progress={progress}
          learned={(id) => !!progress.lessons[id]}
          lastIds={talkLastIds(progress.log)}
          onAnswer={onAnswer}
          open={talkOpen}
          onRound={(r, prev, done) => {
            const s = talkScore(r.results);
            const at = keepRound({ key: TALK_ROUND_KEY, a: s.ok, b: s.onTime, answer: s.total, ms: r.ms, ok: s.ok > 0, mode: "conversa" }, prev, done);
            setTalk(done ? null : { day: dayKey(at), at, ...r });
            return at;
          }}
          onExit={(half) => {
            if (half) setSaved({ title: `Vas ${half.done} de ${half.total}`, sub: "Hoy puedes seguir donde quedaste" });
            setView({ type: "tabs" }); setTab("hoy");
          }}
        />
      </div>
    );
  }

  if (view.type === "simulacro") {
    const m = modeMaterial();
    const route = RUTA_BY_ID.entrevista.ids;
    // habladas: lo aprendido de la ruta que se responde en una pausa; si todavía no hay, cualquier técnica aprendida
    const quick = m.lessons.filter((id) => lessonById(id).targetMs <= SIM_ON_TIME_MS);
    const own = quick.filter((id) => route.includes(id));
    return (
      <div className="app">
        <Simulacro
          progress={progress}
          learned={(id) => !!progress.lessons[id]}
          order={route}
          day={() => dayKey(Date.now())}
          build={() => buildSim({
            facts: m.facts, lessons: own.length ? own : quick, factSteps,
            generate: (id, r) => GENERATORS[lessonById(id).techniqueId](r), title: (id) => lessonById(id).title,
          }, (id) => !!progress.lessons[id], progress.log, rng(Date.now()))}
          open={simOpen}
          done={view.done ?? null}
          onAnswer={onAnswer}
          onEst={(e, r) => {
            const at = Date.now();
            setProgress((p) => ({ ...p, log: appendLog(p.log, { at, key: estKey(e.id), a: Math.round(estOff(e, r.picks) * 100) / 100, b: 0, answer: estTotal(e, r.picks), ms: r.ms, ok: verdictOk(r.verdict), mode: "simulacro", ...(r.typed === null ? { skip: true } : {}) }) }));
          }}
          onCase={(def, g, paper) => keepCase(def, g, paper, 0)}
          onPart={(s, rep) => {
            setSim(rep ? null : s);
            if (rep) { keepRound({ key: SIM_KEY, a: rep.ok, b: rep.onTime, answer: rep.counted, ms: rep.ms, ok: rep.passed, mode: "simulacro" }, null, true); return; }
            const today = dayKey(Date.now());
            const dayDone = progress.stats.days.includes(today);
            setProgress((p) => ({ ...p, stats: { ...p.stats, days: withDay(p.stats.days, today) } }));
            setOpen((o) => nextOpen(o, today, dayDone));
          }}
          onNext={(n, s) => {
            const back: SimView = { type: "simulacro", done: s };
            if (n.kind === "tabla") setView({ type: "fact", id: n.id, from: back });
            else if (n.kind === "caso") setView({ type: "case", id: n.id, from: tab, back });
            else setView({ type: "technique", id: n.id, back });
          }}
          onExit={(parts) => {
            if (parts) setSaved({ title: parts === 1 ? "Primera parte lista" : "Dos partes listas", sub: "Hoy puedes seguir donde quedaste" });
            setView({ type: "tabs" });
          }}
        />
      </div>
    );
  }

  if (view.type === "calibra") {
    return (
      <div className="app">
        <Calibra
          progress={progress}
          onBet={(b) => { const at = Date.now(); setProgress((p) => ({ ...p, log: appendLog(p.log, calEntry(b, p.log, at)) })); }}
          onRound={() => setProgress((p) => {
            const today = dayKey(Date.now());
            return { ...p, stats: { ...p.stats, days: p.stats.days.includes(today) ? p.stats.days : [...p.stats.days, today].slice(-400), sessions: p.stats.sessions + 1 } };
          })}
          onCotas={() => setView({ type: "technique", id: "cotas", back: view })}
          onExit={() => setView(view.back ?? { type: "tabs" })}
        />
      </div>
    );
  }

  if (view.type === "boleta") {
    return (
      <div className="app">
        <Boleta
          progress={progress}
          onAnswer={onRoundAnswer(progress.items)}
          onRound={() => closeRound(false)}
          onTechnique={(id) => setView({ type: "technique", id, back: view })}
          onExit={(rs) => { if (rs.length) setSaved(savedText(rs)); setView(view.back ?? { type: "tabs" }); }}
        />
      </div>
    );
  }

  if (view.type === "paper") {
    return (
      <div className="app">
        <PaperIntro progress={progress} onStart={startPaper} onExit={() => { setView({ type: "tabs" }); setTab("aprender"); }} />
      </div>
    );
  }

  if (view.type === "case") {
    const def = CASE_BY_ID[view.id];
    return (
      <div className="app">
        <CasePlayer
          key={view.id}
          def={def}
          bestOf={(paper) => bestCaseMs(progress.log, def.id, paper)}
          onAnswer={onAnswer}
          onGraded={(g, paper) => keepCase(def, g, paper)}
          onExit={() => { setView(view.back ?? { type: "tabs" }); setTab(view.from); }}
        />
      </div>
    );
  }

  if (view.type === "drill") {
    return (
      <div className="app">
        <Drill
          questions={view.questions}
          mode={view.mode}
          fastMs={view.fastMs}
          onAnswer={onRoundAnswer(view.before, view.daily)}
          onFinish={finish(view)}
          onExit={(rs) => { if (rs.length) setSaved(savedText(rs)); setView({ type: "tabs" }); }}
        />
      </div>
    );
  }

  if (view.type === "summary") {
    return (
      <div className="app">
        <Summary
          title={view.title} results={view.results} fastMs={view.fastMs} note={view.note} before={view.before} after={progress.items}
          practiced={Object.keys(view.practiced ?? {})}
          focus={view.focus}
          onFact={(id, was) => setView({ type: "fact", id, was, practice: view.practiced?.[id], from: view })}
          onDone={() => setView({ type: "tabs" })}
        />
      </div>
    );
  }

  if (view.type === "fact") {
    return (
      <div className="app">
        <FactSheet
          id={view.id} was={view.was} progress={progress} now={now}
          practice={view.practice}
          onBack={() => setView(view.from.type === "summary" ? { ...view.from, focus: view.id } : view.from)}
          onPractice={() => practiceFact(view)}
          onTechnique={(id) => setView({ type: "technique", id, back: view })}
        />
      </div>
    );
  }

  if (view.type === "fact-drill") {
    const { sheet } = view;
    return (
      <div className="app">
        <Drill
          questions={view.questions}
          mode="review"
          fastMs={targetOf(sheet.id)}
          onAnswer={onRoundAnswer(progress.items)}
          onExit={() => setView(sheet)}
          onFinish={(rs) => {
            closeRound(false);
            const own = rs.filter((r) => r.key === factDrillKey(sheet.id) && r.ok && !r.retry).map((r) => r.ms);
            const practice = { ok: rs.filter((r) => r.ok && !r.retry).length, total: FACT_DRILL, ms: median(own) };
            const from = sheet.from.type === "summary" ? { ...sheet.from, practiced: { ...sheet.from.practiced, [sheet.id]: practice } } : sheet.from;
            setView({ ...sheet, practice, from });
          }}
        />
      </div>
    );
  }

  if (view.type === "medir") {
    const { goal, from } = view;
    return (
      <div className="app">
        <Medir
          key={view.run}
          progress={progress} now={now} goal={goal} done={view.done}
          onAnswer={onRoundAnswer(progress.items)}
          onVerdict={(id, v, tries) => {
            const at = Date.now();
            setProgress((p) => applyVerdict(p, lessonById(id), v, tries, at));
          }}
          onDone={() => closeRound(false)}
          onTechnique={(id, done) => setView({ type: "technique", id, back: { ...view, done } })}
          onAgain={() => setView({ type: "medir", goal, from, run: view.run + 1 })}
          onExit={(measured, known) => {
            if (measured) setSaved({ title: measured === 1 ? "1 técnica medida" : `${measured} técnicas medidas`, sub: known === 0 ? "Tu ruta ya lo sabe" : known === 1 ? "1 ya la sabías" : `${known} ya las sabías` });
            setView(from === "ruta" ? { type: "ruta", goal } : { type: "tabs" });
          }}
        />
      </div>
    );
  }

  if (view.type === "aldia") {
    return (
      <div className="app">
        <AlDia
          key={view.run}
          progress={progress} now={now} done={view.done}
          onAnswer={onRoundAnswer(progress.items)}
          onVerdict={(id, v, tries) => {
            const at = Date.now();
            setProgress((p) => applyRecall(p, lessonById(id), v, tries, at));
          }}
          onDone={() => closeRound(false)}
          onTechnique={(id, done) => setView({ type: "technique", id, back: { ...view, done } })}
          onRefresh={(id, done) => setView({ type: "lesson", id, from: "back", back: { ...view, done } })}
          onAgain={() => setView({ type: "aldia", run: view.run + 1 })}
          onExit={(measured, firm) => {
            if (measured) setSaved({ title: measured === 1 ? "1 técnica medida" : `${measured} técnicas medidas`, sub: firm === 0 ? "Vuelven de a poco a tus sesiones" : firm === 1 ? "1 sigue firme" : `${firm} siguen firmes` });
            setView({ type: "tabs" });
          }}
        />
      </div>
    );
  }

  if (view.type === "ruta") {
    return (
      <div className="app">
        <Ruta
          progress={progress} now={now} goal={view.goal}
          onLook={(goal) => setView({ type: "ruta", goal })}
          onChoose={(goal) => { changeSettings({ goal }); scrolls.current.hoy = 0; setView({ type: "tabs" }); setTab("hoy"); }}
          onTechnique={(id) => setView({ type: "technique", id, back: view })}
          onOpening={(o) => {
            if (o.kind === "caso") setView({ type: "case", id: o.id, from: tab, back: view });
            else if (o.kind === "escena") setView({ type: "talk" });
            else if (o.kind === "simulacro") setView({ type: "simulacro" });
            else { setView({ type: "tabs" }); setTab(o.kind === "show" ? "shows" : "mundo"); }
          }}
          onMeasure={(goal) => setView({ type: "medir", goal, run: 0, from: "ruta" })}
          onBack={() => setView({ type: "tabs" })}
        />
      </div>
    );
  }

  if (view.type === "cuenta") {
    return (
      <div className="app">
        <TuCuenta
          progress={progress} now={now}
          onBack={() => setView({ type: "tabs" })}
          onTechnique={(id) => setView({ type: "technique", id, back: view })}
          onFact={(id) => setView({ type: "fact", id, from: view })}
        />
      </div>
    );
  }

  if (view.type === "technique") {
    return (
      <div className="app">
        <TechniqueSheet
          key={view.id}
          lesson={LESSONS.find((l) => l.id === view.id)!}
          progress={progress}
          now={now}
          onBack={() => setView(view.back ?? { type: "tabs" })}
          onLesson={(id) => setView({ type: "lesson", id, from: "technique", back: view.back })}
          onReview={reviewTechnique}
          onOpen={(id) => setView({ type: "technique", id, back: view.back })}
          onCalibra={() => setView({ type: "calibra", back: view })}
          onBoleta={() => setView({ type: "boleta", back: view })}
        />
      </div>
    );
  }

  if (view.type === "lesson") {
    const lesson = LESSONS.find((l) => l.id === view.id)!;
    const back = () => (view.from === "back" && view.back ? setView(view.back) : view.from === "technique" ? setView({ type: "technique", id: lesson.id, back: view.back }) : setView({ type: "tabs" }));
    return (
      <div className="app">
        <LessonPlayer
          lesson={lesson}
          learned={!!progress.lessons[lesson.id]}
          short={isShort(progress, lesson.id)}
          refresh={toRefresh(progress).includes(lesson.id)}
          onExit={back}
          onAnswer={onAnswer}
          onPassed={(correct, med) => {
            const at = Date.now();
            setProgress((p) => {
              const prev = p.lessons[lesson.id];
              return {
                ...p,
                lessons: { ...p.lessons, [lesson.id]: { completedAt: prev?.completedAt ?? at, bestBoss: Math.max(prev?.bestBoss ?? 0, correct) } },
                items: prev ? refreshed(p, lesson, med, at) : { ...p.items, [skillKey(lesson.id)]: reviewSkill(newItem(at), { ok: true, ms: Number.isFinite(med) ? med : lesson.targetMs, at }, lesson.targetMs) },
              };
            });
          }}
          onDone={() => {
            if (view.from === "back" && view.back) setView(view.back);
            else if (view.from === "technique") setView({ type: "technique", id: lesson.id, back: view.back });
            else { setView({ type: "tabs" }); setTab("hoy"); }
          }}
        />
      </div>
    );
  }

  if (view.type === "settings") {
    return (
      <div className="app">
        <Settings
          progress={progress}
          now={now}
          undo={canUndo(progress, undo) ? undo : null}
          onSettings={changeSettings}
          onExported={(at) => setProgress((p) => ({ ...p, meta: { ...p.meta, lastBackupAt: at } }))}
          onImport={importBackup}
          onUndo={undoImport}
          onTimes={() => setView({ type: "times" })}
          onBack={() => setView({ type: "tabs" })}
        />
      </div>
    );
  }

  if (view.type === "times") {
    return (
      <div className="app">
        <Times progress={progress} now={now} onBack={() => setView({ type: "settings" })} />
      </div>
    );
  }

  return (
    <div className="app">
      {tab === "hoy" && (
        <Today
          progress={progress} now={now} open={open} talkOpen={talkOpen} simOpen={simOpen}
          onDiagnostic={() => startDiagnostic("A1")}
          onSession={startDaily}
          onLesson={(id) => setView({ type: "lesson", id, from: "tabs" })}
          onTechnique={(id) => setView({ type: "technique", id })}
          onSettings={() => setView({ type: "settings" })}
          onArsenal={() => setTab("arsenal")}
          onGuarda={startGuarda}
          onBoleta={() => setView({ type: "boleta" })}
          onCase={(id) => setView({ type: "case", id, from: "hoy" })}
          onRoute={startRoute}
          onRuta={(goal) => setView({ type: "ruta", goal })}
          onMeasure={(goal) => setView({ type: "medir", goal, run: 0, from: "hoy" })}
          onRecall={() => setView({ type: "aldia", run: 0 })}
          onEar={() => setView({ type: "ear" })}
          onPressure={() => setView({ type: "pressure" })}
          onTalk={() => setView({ type: "talk" })}
          onCuenta={() => setView({ type: "cuenta" })}
          onSim={() => setView({ type: "simulacro" })}
        />
      )}
      {tab === "arsenal" && <Arsenal progress={progress} now={now} onPracticeTier={practiceTier} onDiagnostic={startDiagnostic} onTechnique={(id) => setView({ type: "technique", id })} onFact={(id) => setView({ type: "fact", id, from: { type: "tabs" } })} />}
      {tab === "aprender" && (
        <Learn
          progress={progress} now={now}
          onLesson={(id) => setView({ type: "lesson", id, from: "tabs" })}
          onTechnique={(id) => setView({ type: "technique", id })}
          onArsenal={() => setTab("arsenal")}
          onShows={() => setTab("shows")}
          onMundo={() => setTab("mundo")}
          onCase={(id) => setView({ type: "case", id, from: "aprender" })}
          onPaper={() => setView({ type: "paper" })}
          onCalibra={() => setView({ type: "calibra" })}
          onRuta={(goal) => setView({ type: "ruta", goal })}
          onCuenta={() => setView({ type: "cuenta" })}
          onRecall={() => setView({ type: "aldia", run: 0 })}
          simOpen={simOpen}
          onSim={() => setView({ type: "simulacro" })}
        />
      )}
      {tab === "shows" && (
        <Shows
          progress={progress}
          onLesson={(id) => setView({ type: "lesson", id, from: "tabs" })}
          onStage={(id) => setView({ type: "stage", id })}
          onRehearse={rehearse}
          onPath={() => setView({ type: "magic", run: "recorrido" })}
          onPracticeTier={practiceTier}
        />
      )}
      {tab === "mundo" && (
        <Mundo
          progress={progress} now={now} rates={rates} ratesState={ratesState}
          onRefresh={() => void refreshRates()}
          onTechnique={(id) => setView({ type: "technique", id })}
          onRound={startRound}
          onBoleta={() => setView({ type: "boleta" })}
          onCalibra={() => setView({ type: "calibra" })}
        />
      )}
      {saved && (
        <div className="saved" role="status">
          <span className="saved-ico"><IconCheck /></span>
          <span><b>{saved.title}</b><small>{saved.sub}</small></span>
        </div>
      )}
      <nav className="tabbar five">
        <button className="tab" aria-current={tab === "hoy" ? "page" : undefined} onClick={() => goTab("hoy")}><IconToday />Hoy</button>
        <button className="tab" aria-current={tab === "arsenal" ? "page" : undefined} onClick={() => goTab("arsenal")}><IconGrid />Arsenal</button>
        <button className="tab" aria-current={tab === "aprender" ? "page" : undefined} onClick={() => goTab("aprender")}><IconPath />Aprender</button>
        <button className="tab" aria-current={tab === "shows" ? "page" : undefined} onClick={() => goTab("shows")}><IconSpark />Shows</button>
        <button className="tab" aria-current={tab === "mundo" ? "page" : undefined} onClick={() => goTab("mundo")}><IconCoin />Mundo</button>
      </nav>
    </div>
  );
}
