import type { Lesson } from "./types";

export const anclaLesson: Lesson = {
  id: "ancla",
  techniqueId: "fun.multiplos-ancla",
  path: "nucleo",
  icon: "×75",
  title: "Por 12 y por 75",
  subtitle: "Un año de meses y tres cuartos",
  minutes: 6,
  targetMs: 6000,
  steps: [
    {
      type: "hook",
      title: "24 × 75 sin multiplicar por 75",
      body: "Quítale un cuarto a 24: el cuarto es 6 y quedan 18. Agrega dos ceros: 1.800.",
      visual: "ancla-hook",
    },
    {
      type: "why",
      title: "75 es 100 menos un cuarto",
      body: "24 × 100 son 2.400. De cada 100 sobra un pedazo de 25, o sea un cuarto de todo: 600. Quedan 1.800. Sacar el cuarto antes o después da igual, y antes los números son chicos.",
      visual: "ancla-why",
    },
    {
      type: "rule",
      title: "El 12 es 10 y 2",
      body: "35 × 12: 350 + 70 = 420. Con un gasto al mes es lo mismo: $45.000 son 450.000 + 90.000 = 540.000 al año. Y si el cuarto no es entero, 18 × 75: 18 − 4,5 = 13,5, o sea 1.350.",
      visual: "ancla-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra el cuarto que se quita, o el × 10 y el × 2.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho problemas mezclados, sin reloj: por 75, por 12 y del mes al año.",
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
