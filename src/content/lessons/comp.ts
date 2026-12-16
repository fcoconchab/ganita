import type { Lesson } from "./types";

export const compLesson: Lesson = {
  id: "comp",
  techniqueId: "sum.compensacion",
  path: "nucleo",
  icon: "≈",
  title: "Compensación",
  subtitle: "Redondea, suma y devuelve lo que sobró",
  minutes: 6,
  targetMs: 5000,
  steps: [
    {
      type: "hook",
      title: "543 + 386 sin llevar",
      body: "386 está a 14 de 400. Suma 400: 543 + 400 = 943. Devuelve los 14 que sobraron: 943 − 14 = 929.",
      visual: "comp-hook",
    },
    {
      type: "why",
      title: "Por qué funciona",
      body: "Sumar 386 es lo mismo que sumar 400 y quitar 14, porque 400 − 14 = 386. El salto redondo no lleva reservas, y el ajuste chico queda para el final.",
      visual: "comp-line",
    },
    {
      type: "rule",
      title: "Para restar, al revés",
      body: "Restar 309 es restar 300 y después 9 más: 783 − 309 = 483 − 9 = 474. Restar 297 es restar 300 y devolver 3: 783 − 297 = 483 + 3 = 486. Úsala cuando el número está cerca de una centena.",
      visual: "comp-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra cómo redondear. Escribe el resultado completo.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho problemas mezclados, sumas y restas, sin reloj. Si fallas, verás el camino.",
      count: 8,
    },
    {
      type: "boss",
      title: "El jefe",
      body: "Diez problemas con reloj. Necesitas 9 correctos para dominar la técnica.",
      count: 10,
      pass: 9,
      targetMs: 6000,
    },
  ],
};
