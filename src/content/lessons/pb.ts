import type { Lesson } from "./types";

export const pbLesson: Lesson = {
  id: "pb",
  techniqueId: "mag.puntos-base-sobre-montos-grandes",
  path: "banquero",
  icon: "pb",
  title: "Puntos base",
  subtitle: "25 pb de 2.000 millones son 5 millones",
  minutes: 7,
  targetMs: 7000,
  steps: [
    {
      type: "hook",
      title: "25 puntos base de 2.000 millones",
      body: "100 puntos base son 1%: 20 millones. 25 puntos son un cuarto de eso: 5 millones.",
      visual: "pb-hook",
    },
    {
      type: "why",
      title: "El 1% partido en 100",
      body: "Una tasa que va de 4% a 5% recorre 100 puntos base. De 4% a 4,25% son 25. Se usan para que nadie dude si “subió 0,25%” son puntos o una parte de la tasa.",
      visual: "pb-why",
    },
    {
      type: "rule",
      title: "Siempre desde el 1%",
      body: "75 puntos base de 8.000 millones: el 1% son 80 y 80 × 0,75 = 60, en millones. Entre dos tasas, resta y multiplica por 100: de 4,75% a 5,25% hay 0,5, o sea 50 puntos base.",
      visual: "pb-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra el 1%, que son 100 puntos base.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho problemas mezclados, sin reloj. Fíjate en qué te piden: millones o puntos.",
      count: 8,
    },
    {
      type: "boss",
      title: "El jefe",
      body: "Diez problemas con reloj. Necesitas 9 correctos para dominar la técnica.",
      count: 10,
      pass: 9,
      targetMs: 9000,
    },
  ],
};
