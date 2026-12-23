import type { Lesson } from "./types";

export const velmedLesson: Lesson = {
  id: "velmed",
  techniqueId: "pru.velocidad-media-armonica",
  path: "nucleo",
  icon: "⇄",
  title: "Velocidad media",
  subtitle: "Ida a 60 y vuelta a 40 no es 50",
  minutes: 7,
  targetMs: 11000,
  steps: [
    {
      type: "hook",
      title: "Ida a 60, vuelta a 40",
      body: "Inventa un camino que calce con las dos: 120 km. La ida toma 2 horas y la vuelta 3. Son 240 km en 5 horas: 240 ÷ 5 = 48, no 50.",
      visual: "velmed-hook",
    },
    {
      type: "why",
      title: "Lo lento dura más",
      body: "El promedio simple supone el mismo tiempo en cada tramo. Acá hay 2 horas a 60 y 3 horas a 40, y esa hora extra tira el promedio hacia abajo: 48.",
      visual: "velmed-why",
    },
    {
      type: "rule",
      title: "Dos que trabajan juntos",
      body: "Es la misma idea. Uno demora 6 horas y otro 3. En 6 horas hacen 1 y 2 tareas: son 3 en 6 horas, así que juntos demoran 6 ÷ 3 = 2 horas.",
      visual: "velmed-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía te da los km o las horas que calzan con los dos.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho problemas mezclados, sin reloj. El camino lo inventas tú: el que divida fácil.",
      count: 8,
    },
    {
      type: "boss",
      title: "El jefe",
      body: "Diez problemas con reloj. Necesitas 9 correctos para dominar la técnica.",
      count: 10,
      pass: 9,
      targetMs: 13000,
    },
  ],
};
