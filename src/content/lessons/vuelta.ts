import type { Lesson } from "./types";

export const vueltaLesson: Lesson = {
  id: "vuelta",
  techniqueId: "fin.x-de-y-y-de-x",
  path: "banquero",
  icon: "%⇄",
  title: "Dar vuelta el porcentaje",
  subtitle: "16% de 25 es 25% de 16",
  minutes: 7,
  targetMs: 5000,
  steps: [
    {
      type: "hook",
      title: "16% de 25 es 25% de 16",
      body: "Da lo mismo cuál de los dos lleva el %. 25% de 16 es un cuarto de 16: 4. Eso mismo es 16% de 25.",
      visual: "vuelta-hook",
    },
    {
      type: "why",
      title: "Por qué da lo mismo",
      body: "Los dos son 16 × 25 ÷ 100. Un rectángulo de 16 por 25 tiene los mismos cuadritos que uno de 25 por 16: lo giras y la cuenta queda fácil.",
      visual: "vuelta-why",
    },
    {
      type: "rule",
      title: "También con 75 y con 250",
      body: "Con 75 son tres cuartos: 12% de 75 = 9. Con 250 son dos veces y media: 12% de 250 = 2,5 × 12 = 30. Si ninguno de los dos es fácil como %, no des vuelta nada y usa bloques de 10% y 1%.",
      visual: "vuelta-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra el porcentaje ya dado vuelta. Escribe el resultado.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho problemas mezclados, sin reloj. Mira primero el número, no el porcentaje.",
      count: 8,
    },
    {
      type: "boss",
      title: "El jefe",
      body: "Diez problemas con reloj. Necesitas 9 correctos para dominar la técnica.",
      count: 10,
      pass: 9,
      targetMs: 7000,
    },
  ],
};
