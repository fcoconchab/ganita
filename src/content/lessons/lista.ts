import type { Lesson } from "./types";

export const listaLesson: Lesson = {
  id: "lista",
  techniqueId: "sum.agrupar-decenas-redondas",
  path: "nucleo",
  icon: "100",
  title: "Parejas redondas",
  subtitle: "Sumar varios números sin seguir el orden",
  minutes: 6,
  targetMs: 8000,
  steps: [
    {
      type: "hook",
      title: "Cuatro números, dos parejas",
      body: "En 37 + 18 + 63 + 82, el 37 con el 63 hacen 100, y el 18 con el 82 también. Son 200, casi sin sumar.",
      visual: "lista-hook",
    },
    {
      type: "why",
      title: "Por qué funciona",
      body: "Una suma no cambia si cambias el orden. Junta los pedazos que se completan y te quedan dos barras de 100.",
      visual: "lista-why",
    },
    {
      type: "rule",
      title: "Mira las unidades",
      body: "Una pareja cierra en redondo cuando sus unidades suman 10: 1 con 9, 2 con 8, 3 con 7, 4 con 6. En 36 + 47 + 8 + 24 + 53 hay dos: 36 + 24 = 60 y 47 + 53 = 100. El 8 que queda solo va al final: 168.",
      visual: "lista-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra las dos parejas. Escribe la suma completa.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho listas, sin reloj. Primero busca las parejas y después suma.",
      count: 8,
    },
    {
      type: "boss",
      title: "El jefe",
      body: "Diez problemas con reloj. Necesitas 9 correctos para dominar la técnica.",
      count: 10,
      pass: 9,
      targetMs: 11000,
    },
  ],
};
