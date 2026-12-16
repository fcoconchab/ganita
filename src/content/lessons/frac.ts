import type { Lesson } from "./types";

export const fracLesson: Lesson = {
  id: "frac",
  techniqueId: "div.fraccion-decimal",
  path: "banquero",
  icon: "⅛",
  title: "Fracción a %",
  subtitle: "Las anclas que convierten al tiro",
  minutes: 6,
  targetMs: 5000,
  steps: [
    {
      type: "hook",
      title: "1/8 en un segundo",
      body: "La mitad de 100 es 50, su mitad es 25 y la mitad otra vez es 12,5. Por eso 1/8 = 12,5%, y 3/8 = 3 × 12,5% = 37,5%.",
      visual: "frac-hook",
    },
    {
      type: "why",
      title: "Por qué funciona",
      body: "Un porcentaje es una fracción con 100 abajo. 1/8 es partir 100 en 8 pedazos iguales: cada uno vale 12,5. Tres pedazos valen 37,5.",
      visual: "frac-bar",
    },
    {
      type: "rule",
      title: "Llevar a 100, o usar un ancla",
      body: "Si el número de abajo divide a 100, multiplica arriba y abajo: 7/25 = 28/100 = 28%. Si no, usa un ancla: 1/3 ≈ 33,3%, 1/6 ≈ 16,7%, 1/7 ≈ 14,3%, 1/9 ≈ 11,1% y 1/12 ≈ 8,3%. Así 2/3 ≈ 66,7%. Responde con un decimal cuando no es exacto.",
      visual: "frac-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra el ancla o el camino a 100. Escribe el %.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho fracciones mezcladas, sin reloj. Si fallas, verás el camino.",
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
