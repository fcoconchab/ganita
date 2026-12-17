import type { Lesson } from "./types";

export const pctLesson: Lesson = {
  id: "pct",
  techniqueId: "fin.bloques-de-10-5-y-1",
  path: "banquero",
  icon: "%",
  title: "Bloques de 10%, 5% y 1%",
  subtitle: "Cualquier % con piezas que salen de correr la coma",
  minutes: 6,
  targetMs: 6000,
  steps: [
    {
      type: "hook",
      title: "15% de 84 en dos pasos",
      body: "El 10% es correr la coma: 8,4. El 5% es la mitad de eso: 4,2. Juntos: 8,4 + 4,2 = 12,6.",
      visual: "pct-hook",
    },
    {
      type: "why",
      title: "Por qué funciona",
      body: "Un porcentaje se arma con pedazos. 15% es 10% más 5%, así que 15% de 84 = 10% de 84 + 5% de 84. El 10% sale de correr la coma y el 5% de sacar la mitad.",
      visual: "pct-bar",
    },
    {
      type: "rule",
      title: "Con el 1% armas el resto",
      body: "El 1% es correr la coma dos lugares: 1% de 150 = 1,5. Con eso, 34% de 150 = 3 × 15 + 4 × 1,5 = 51. Sobre 50%, resta el complemento: 80% de 33 = 33 − 20% de 33 = 33 − 6,6 = 26,4.",
      visual: "pct-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra los bloques. Escribe el resultado.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho porcentajes mezclados, sin reloj. Si fallas, verás el camino.",
      count: 8,
    },
    {
      type: "boss",
      title: "El jefe",
      body: "Diez problemas con reloj. Necesitas 9 correctos para dominar la técnica.",
      count: 10,
      pass: 9,
      targetMs: 8000,
    },
  ],
};
