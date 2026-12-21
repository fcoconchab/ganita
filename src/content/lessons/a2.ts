import type { Lesson } from "./types";

export const a2Lesson: Lesson = {
  id: "a2",
  techniqueId: "fun.tablas-del-11-al-19",
  path: "nucleo",
  icon: "14×7",
  title: "Tablas del 11 al 19",
  subtitle: "Decena + unidades; el 18 y el 19, desde 20",
  minutes: 6,
  targetMs: 3000,
  steps: [
    {
      type: "hook",
      title: "14 × 7 sin la tabla del 14",
      body: "Parte el 14 en 10 y 4. Primero 10 × 7 = 70, después 4 × 7 = 28. Suma: 14 × 7 = 70 + 28 = 98. Son dos tablas que ya sabes.",
      visual: "a2-hook",
    },
    {
      type: "why",
      title: "Por qué funciona",
      body: "14 × 7 es un rectángulo de 14 columnas y 7 filas. Corta después de la columna 10: queda un bloque de 10 × 7 y una franja de 4 × 7. La suma nunca lleva reserva en las unidades, porque 70 termina en 0.",
      visual: "a2-area",
    },
    {
      type: "rule",
      title: "Con el 18 y el 19, desde 20",
      body: "Al 19 le falta 1 para 20: 19 × 7 = 140 − 7 = 133. Al 18 le faltan 2: 18 × 7 = 140 − 14 = 126. Del 11 al 17, decena + unidades: 17 × 8 = 80 + 56 = 136.",
      visual: "a2-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra cómo partir. Escribe las dos tablas y después el total.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho problemas mezclados, sin reloj. Si fallas, verás el camino.",
      count: 8,
    },
    {
      type: "boss",
      title: "El jefe",
      body: "Diez problemas con reloj. Necesitas 9 correctos para dominar la técnica.",
      count: 10,
      pass: 9,
      targetMs: 4000,
    },
  ],
};
