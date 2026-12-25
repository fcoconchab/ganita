import type { Lesson } from "./types";

export const pot2Lesson: Lesson = {
  id: "pot2",
  techniqueId: "fun.potencias-de-2-hasta-2",
  path: "nucleo",
  icon: "2ⁿ",
  title: "Potencias de 2",
  subtitle: "Doblar muchas veces con tres anclas",
  minutes: 6,
  targetMs: 8000,
  steps: [
    {
      type: "hook",
      title: "Doblar 13 veces en un paso",
      body: "Doblar 10 veces es × 1.024. Las otras 3 son × 8. Entonces 2¹³ es 1.024 × 8: 8.000 + 192 = 8.192.",
      visual: "pot2-hook",
    },
    {
      type: "why",
      title: "Doblar y seguir doblando es multiplicar",
      body: "Dobla un punto 3 veces: 8. Toma esa fila y dóblala 2 veces más: 4 filas de 8 son 32. En total fueron 5 dobles, y 8 × 4 = 32. Por eso puedes partir los dobles donde te convenga.",
      visual: "pot2-why",
    },
    {
      type: "rule",
      title: "Tres anclas de memoria",
      body: "5 dobles son 32, 8 son 256 y 10 son 1.024. Las demás están a un paso: 7 dobles son 32 × 4 = 128. Y si algo parte en 15 y se dobla 5 veces, 15 × 32 = 480.",
      visual: "pot2-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra el ancla y cuánto falta. Escribe el resultado completo.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho problemas mezclados, sin reloj: potencias de 2 y cosas que se doblan.",
      count: 8,
    },
    {
      type: "boss",
      title: "El jefe",
      body: "Diez problemas con reloj. Necesitas 9 correctos para dominar la técnica.",
      count: 10,
      pass: 9,
      targetMs: 10000,
    },
  ],
};
