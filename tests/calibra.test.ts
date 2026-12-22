import { describe, expect, it } from "vitest";
import { DATOS, TOPIC_LABEL, type Topic } from "../src/content/datos";
import {
  CAL_ROUND, aboveMiddle, atLeastHits, atMost, bigText, buildCalibra, calEntry, calKey, calSummary, hitsWith, inside, judge, leanText,
  middleOf, missText, openFactor, posOf, roundVerdict, roughText, scaleOf, stopAt, stops, typicalWidth, valueText, type Bet,
} from "../src/core/calibra";
import { emptyProgress, migrate, type LogEntry } from "../src/core/storage";
import { mergeProgress } from "../src/core/backup";
import { logToCSV } from "../src/core/timing";

const D = Object.fromEntries(DATOS.map((d) => [d.id, d]));
const v = (id: string) => D[id].value;
const bet = (lo: number, hi: number, value: number, id = "x"): Bet => ({ id, lo, hi, value, ms: 1000 });

describe("banco de datos", () => {
  it("tiene al menos 80 datos con ids únicos y los cuatro temas", () => {
    expect(DATOS.length).toBeGreaterThanOrEqual(80);
    expect(new Set(DATOS.map((d) => d.id)).size).toBe(DATOS.length);
    for (const t of Object.keys(TOPIC_LABEL) as Topic[]) expect(DATOS.filter((d) => d.topic === t).length).toBeGreaterThanOrEqual(12);
  });
  it("cada dato trae pregunta, valor, fuente y enlace seguro; sin guiones largos", () => {
    for (const d of DATOS) {
      expect(d.q, d.id).toMatch(/^¿.+\?$/);
      expect(d.value, d.id).toBeGreaterThan(0);
      expect(d.source.length, d.id).toBeGreaterThan(2);
      expect(new URL(d.url).protocol, d.id).toBe("https:");
      expect(!!d.pre || !!d.unit, d.id).toBe(true);
      expect(d.short.length, d.id).toBeLessThanOrEqual(20);
      expect(`${d.q}${d.short}${d.source}${d.tip ?? ""}`, d.id).not.toMatch(/—/);
      if (!d.decimal) expect(Number.isInteger(d.value), d.id).toBe(true);
    }
  });
  it("si la pregunta dice un año, el dato lleva ese año", () => {
    for (const d of DATOS) {
      const y = d.q.match(/\b20\d\d\b/)?.[0];
      if (y) expect(d.year, d.id).toContain(y);
    }
  });

  // cada comparación de los `tip` se recalcula con los datos del mismo banco
  const near = (x: number, y: number, rel = 0.05) => expect(Math.abs(x / y - 1), `${x} vs ${y}`).toBeLessThanOrEqual(rel);
  it("las comparaciones son verdad", () => {
    const cl = v("pob-chile"), mundo = 8_216_360_214;
    near(cl / v("hogares"), 2.8, 0.01);
    near(v("pob-rm") / cl, 0.4, 0.01);
    expect(v("pob-puente-alto") / v("pob-punta-arenas")).toBeGreaterThan(4);
    near(v("pob-rapa-nui") / v("area-rapa-nui"), 29, 0.02);
    near(v("vehiculos") / v("hogares"), 1, 0.06);
    near(v("metro-viajes") / 365, 1_800_000, 0.01);
    near(v("metro-estaciones") / v("metro-km"), 1, 0.05);
    near(v("nacimientos") / 365, 400, 0.01);
    expect(2_856_441 / v("turistas-chile")).toBeGreaterThan(0.45);
    expect(2_856_441 / v("turistas-chile")).toBeLessThan(0.5);
    near(v("aeropuerto-scl") / 365, 73_000, 0.01);
    near(v("exportaciones") / cl, 5_800, 0.01);
    expect(v("exportaciones") / cl).toBeLessThan(5_800);
    near(v("cerezas") / v("exportaciones"), 0.03, 0.06);
    near(v("exportaciones") / v("pib-chile"), 0.3, 0.01);
    near(v("vino") / cl, 45, 0.01);
    near(v("escolares") / cl, 0.2, 0.05);
    near(cl / v("empresas-chile"), 15, 0.03);
    expect(865_324 / v("empresas-chile")).toBeGreaterThan(0.7);
    expect(v("celulares")).toBeGreaterThan(cl);
    expect(v("apple")).toBeGreaterThan(v("pib-chile"));
    near(v("walmart-ventas") / v("pib-chile"), 2, 0.01);
    near(v("tesla") / v("autos-mundo"), 0.017, 0.01);
    expect(v("airbus") / 365).toBeGreaterThan(2);
    near(mundo / v("coca-cola"), 3.7, 0.02);
    near(v("visa") / 365, 770e6, 0.01);
    near(v("atlanta") / v("aeropuerto-scl"), 4, 0.01);
    near(v("pob-brasil") / cl, 11.5, 0.01);
    expect(v("pob-nigeria")).toBeGreaterThan(v("pob-brasil"));
    expect(v("pob-uruguay") / v("pob-rm")).toBeLessThan(0.5);
    near(v("pob-australia") / cl, 1.5, 0.01);
    near(v("pob-islandia") / v("pob-punta-arenas"), 3, 0.02);
    near(v("pib-argentina") / v("pib-chile"), 1.9, 0.01);
    near(v("area-chile") / v("area-uruguay"), 4.3, 0.01);
    near(v("autos-mundo") / (365 * 86_400), 3, 0.03);
    near(v("acero") * 1000 / mundo, 225, 0.01);
    near(v("cafe") * 60 / mundo, 1.3, 0.02);
    near(v("petroleo") * 159 / mundo, 2, 0.02);
    near(v("canal-panama") / 365, 38, 0.01);
    near(v("nilo") / v("largo-chile"), 1.6, 0.03);
    near(v("muralla") / v("largo-chile"), 5, 0.01);
    near(v("burj") / v("costanera"), 2.76, 0.01);
    near(v("golden-gate") / v("titanic"), 10, 0.02);
    expect(v("titanic") / v("costanera")).toBeGreaterThan(0.85);
    near(195_439 / v("rae"), 2, 0.06);
    near(v("luna") / (2 * 6378.137), 30, 0.01);
    near(v("sol") / 299_792.458, 500, 0.01);
    near(2 * Math.PI * 6378.137, v("vuelta-tierra"), 0.0001);
    near(29.78 * 3600, v("velocidad-tierra"), 0.0001);
    near(v("concorde") / 1062, 2, 0.03); // velocidad del sonido a la altura de crucero, unos 1.062 km/h
    near((v("fosa-marianas") - v("everest")) / 1000, 2, 0.05);
    near(70 * 1440, v("latidos"), 0.01);
    expect(v("estacion-espacial") / 1000 / v("ballena")).toBeGreaterThan(2);
    expect(v("737-bencina") / 50).toBeGreaterThan(500);
  });
});

describe("escala de ceros", () => {
  it("todo dato cae dentro de su escala, lejos de las orillas y no siempre al medio", () => {
    const pos: number[] = [];
    for (const d of DATOS) for (let seed = 1; seed <= 200; seed++) {
      const s = scaleOf(d, seed * 101);
      const p = posOf(s, d.value);
      if (p < 0.18 || p > 0.82 || s.to - s.from < 5) throw new Error(`${d.id}: ${p}`);
      pos.push(p);
    }
    expect(pos.filter((p) => p < 0.4).length / pos.length).toBeGreaterThan(0.2);
    expect(pos.filter((p) => p > 0.6).length / pos.length).toBeGreaterThan(0.2);
  });
  it("las puntas van por números redondos, en orden y sin saltos de más de 14%", () => {
    const s = { from: 3, to: 8, decimal: false };
    const list = stops(s);
    expect(list[0]).toBe(1000);
    expect(list[list.length - 1]).toBe(1e8);
    for (let i = 1; i < list.length; i++) {
      expect(list[i]).toBeGreaterThan(list[i - 1]);
      expect(list[i] / list[i - 1]).toBeLessThan(1.141);
      expect(Number.isInteger(list[i])).toBe(true);
    }
    expect(stops({ from: 0, to: 5, decimal: false }).slice(0, 4)).toEqual([1, 2, 3, 4]);
    expect(stops({ from: -1, to: 4, decimal: true }).slice(0, 4)).toEqual([0.1, 0.2, 0.3, 0.4]);
    expect(list[stopAt(list, s, 0)]).toBe(1000);
    expect(list[stopAt(list, s, 1)]).toBe(1e8);
    expect(list[stopAt(list, s, posOf(s, 2_510_000))]).toBe(2_500_000);
  });
  it("el medio es el de Entre dos cotas", () => {
    expect(middleOf(1e6, 1e8)).toBeCloseTo(1e7, 3);
  });
});

describe("textos", () => {
  it("escribe los números como se dicen en Chile", () => {
    expect(bigText(18_480_432)).toBe("18.480.432");
    expect(bigText(1_000_000)).toBe("1 millón");
    expect(bigText(1_500_000)).toBe("1,5 millones");
    expect(bigText(1_520_000_000)).toBe("1.520 millones");
    expect(bigText(107_004_000_000)).toBe("107.004 millones");
    expect(bigText(1e12)).toBe("1 billón");
    expect(bigText(3e13)).toBe("30 billones");
    expect(bigText(8.9)).toBe("8,9");
    expect(roughText(1_364_000)).toBe("1,4 millones");
    expect(roughText(23_456)).toBe("23.000");
    expect(valueText(D.exportaciones, v("exportaciones"))).toBe("US$ 107.004 millones");
    expect(valueText(D["turistas-mundo"], v("turistas-mundo"))).toBe("1.520 millones de llegadas");
    expect(valueText(D["ingreso-mediano"], 680_000)).toBe("$680.000");
    expect(valueText(D["pob-chile"], v("pob-chile"))).toBe("18.480.432 personas");
  });
  it("dice por cuánto se escapó", () => {
    expect(missText(bet(10, 100, 50))).toBe("");
    expect(missText(bet(10, 100, 300))).toBe("Es 3 veces tu techo");
    expect(missText(bet(10, 100, 140))).toBe("Pasó tu techo por un 40%");
    expect(missText(bet(10, 100, 4))).toBe("Tu piso era 2,5 veces el dato");
    expect(missText(bet(10, 100, 8))).toBe("Quedó un 20% bajo tu piso");
    expect(missText(bet(10, 1000, 1002))).toBe("Pasó tu techo por menos de un 1%");
  });
  it("las puntas cuentan como adentro", () => {
    expect(inside(bet(10, 100, 100))).toBe(true);
    expect(inside(bet(10, 100, 10))).toBe(true);
  });
});

describe("elegir los datos", () => {
  const play = (rounds: number) => {
    let log: LogEntry[] = [];
    const all: string[][] = [];
    for (let r = 0; r < rounds; r++) {
      const ds = buildCalibra(log, 1000 + r * 77);
      all.push(ds.map((d) => d.id));
      for (const d of ds) log = [...log, calEntry(bet(1, 2, d.value, d.id), log, log.length + 1)];
    }
    return { log, all };
  };
  it("diez distintos, temas mezclados y sin dos que se delaten", () => {
    for (let seed = 1; seed <= 200; seed++) {
      const ds = buildCalibra([], seed);
      expect(new Set(ds.map((d) => d.id)).size).toBe(CAL_ROUND);
      const groups = ds.map((d) => d.group).filter(Boolean);
      expect(new Set(groups).size).toBe(groups.length);
      expect(new Set(ds.map((d) => d.topic)).size).toBe(4);
      for (let i = 1; i < ds.length; i++) expect(ds[i].topic).not.toBe(ds[i - 1].topic);
    }
  });
  it("dos rondas pedidas casi al mismo tiempo no parten igual", () => {
    const first = new Set(Array.from({ length: 40 }, (_, i) => buildCalibra([], 1_797_906_754_367 + i)[0].id));
    expect(first.size).toBeGreaterThan(15);
  });
  it("no repite mientras queden datos nuevos, y después vuelve a los más antiguos", () => {
    const { all, log } = play(12);
    const first = all.slice(0, 6).flat();
    expect(new Set(first).size).toBe(first.length);
    expect(new Set(all.flat()).size).toBe(DATOS.length);
    for (const r of all) expect(r.length).toBe(CAL_ROUND);
    expect(log.filter((e) => !e.retry).length).toBe(DATOS.length);
  });
});

describe("medir la calibración", () => {
  it("binomial: los números que se citan", () => {
    expect(atMost(7, 10)).toBeCloseTo(0.0702, 4);
    expect(atMost(8, 10)).toBeCloseTo(0.2639, 4);
    expect(atMost(15, 20)).toBeCloseTo(0.0432, 4);
    expect(atLeastHits(10, 10)).toBeCloseTo(0.3487, 4); // "1 de cada 3 veces"
  });
  it("solo acusa cuando el azar no lo explica", () => {
    expect(judge(5, 6)).toBe("pocos");
    expect(judge(7, 10)).toBe("angosto");
    expect(judge(8, 10)).toBe("justo");
    expect(judge(10, 10)).toBe("justo");
    expect(judge(21, 21)).toBe("justo");
    expect(judge(22, 22)).toBe("ancho");
    expect(judge(45, 50)).toBe("justo");
    expect(judge(40, 50)).toBe("angosto");
  });
  it("cuánto abrir: con ese factor se aciertan 9, y con uno menor no", () => {
    let s = 7;
    const rand = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let t = 0; t < 300; t++) {
      const bets = Array.from({ length: 10 }, () => {
        const value = 10 ** (2 + 6 * rand());
        const mid = value * 10 ** (2 * rand() - 1), w = 10 ** (0.5 * rand());
        return bet(mid / w, mid * w, value);
      });
      const f = openFactor(bets);
      expect(hitsWith(bets, f)).toBeGreaterThanOrEqual(9);
      if (f > 1) expect(hitsWith(bets, f < 10 ? f - 0.11 : f - 1.01)).toBeLessThan(9);
      else expect(hitsWith(bets, 1)).toBeGreaterThanOrEqual(9);
    }
  });
  it("veredicto de la ronda y sesgo", () => {
    const good = Array.from({ length: 9 }, () => bet(10, 1000, 100.5));
    const round = [...good, bet(10, 100, 300)];
    expect(roundVerdict(round).title).toBe("Justo lo que prometiste");
    const bad = [...good.slice(0, 5), bet(10, 100, 300), bet(10, 100, 200), bet(10, 100, 250), bet(10, 100, 220), bet(10, 100, 900)];
    expect(roundVerdict(bad).body).toContain("Multiplicando cada techo por 3 y dividiendo cada piso por 3 habrías acertado 9 de 10.");
    expect(aboveMiddle(bad)).toBe(10);
    expect(leanText(bad)).toContain("quedarte corto");
    expect(leanText([...good.slice(0, 5), ...Array.from({ length: 5 }, () => bet(10, 1000, 20))])).toBe("");
    expect(typicalWidth(round)).toBe(100);
  });
});

describe("historial y registro", () => {
  const mk = (id: string, ok: boolean, at: number, log: LogEntry[]) => calEntry(bet(ok ? 1 : v(id) * 2, v(id) * 4, v(id), id), log, at);
  it("un dato repetido no cuenta, y los otros modos no se mezclan", () => {
    let log: LogEntry[] = [{ at: 1, key: "f:7x8", a: 7, b: 8, ms: 900, ok: false, mode: "review" }];
    log = [...log, mk("nilo", true, 2, log)];
    log = [...log, mk("burj", false, 3, log)];
    log = [...log, mk("burj", true, 4, log)];
    const s = calSummary(log);
    expect([s.n, s.hits, s.seen]).toEqual([2, 1, 2]);
    expect(log[3].retry).toBe(true);
  });
  it("se guarda, se respalda y sale en la planilla sin tocar el resto del progreso", () => {
    const e = calEntry(bet(2.5, 20, 8.9, "palta"), [], 1_790_000_000_000);
    expect(e.key).toBe(calKey("palta"));
    const p = { ...emptyProgress(1), log: [e] };
    const back = migrate(JSON.parse(JSON.stringify(p)), 2);
    expect(back.log).toEqual([e]);
    expect(back.version).toBe(2);
    expect(mergeProgress(emptyProgress(1), back).log).toEqual([e]);
    expect(logToCSV([e])).toContain("cal:palta;;2,5;20;8,9;1;1000;calibracion;0;0");
  });
});
