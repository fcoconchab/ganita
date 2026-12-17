import type { Lesson } from "./types";

export const beLesson: Lesson = {
  id: "be",
  techniqueId: "fin.punto-de-equilibrio",
  path: "banquero",
  icon: "BE",
  title: "Punto de equilibrio",
  subtitle: "Fijos ÷ lo que deja cada unidad",
  minutes: 7,
  targetMs: 8000,
  steps: [
    {
      type: "hook",
      title: "¿Cuántas hay que vender para no perder?",
      body: "Fijos de $12 millones al año y cada unidad deja $2.000: 12 millones ÷ 2.000 = 6.000 unidades. Bajo eso pierdes plata, sobre eso ganas.",
      visual: "be-hook",
    },
    {
      type: "why",
      title: "Cada unidad tapa un pedazo de los fijos",
      body: "Lo que deja una unidad es su precio menos su costo variable: el margen de contribución. Con precio $5.000 y costo $3.000, deja 5.000 − 3.000 = 2.000. Esos $2.000 van tapando los fijos, y cuando la suma llega a los $12 millones, empatas.",
      visual: "be-why",
    },
    {
      type: "rule",
      title: "Con margen en %, sale en ventas",
      body: "Si te dan el margen de contribución en %, divide los fijos por ese %: fijos de $30 millones con margen de 40% piden 30 ÷ 0,4 = 75: $75 millones en ventas. Dividir por 40% es multiplicar por 2,5; por 25%, multiplicar por 4; por 20%, por 5.",
      visual: "be-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra el primer paso. Escribe el resultado exacto.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho problemas con contexto, sin reloj. Aquí la respuesta es exacta: en una entrevista el equilibrio no se redondea.",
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
