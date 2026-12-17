import type { Lesson } from "./types";

export const variationLesson: Lesson = {
  id: "var",
  techniqueId: "fin.variacion-porcentual",
  path: "banquero",
  icon: "Δ%",
  title: "Variación %",
  subtitle: "Cuánto subió o bajó, contra donde partiste",
  minutes: 6,
  targetMs: 6000,
  steps: [
    {
      type: "hook",
      title: "De 80 a 92, ¿cuánto subió?",
      body: "Subió 12. Contra la base de 80: 12 ÷ 80 = 0,15, o sea 15%.",
      visual: "var-hook",
    },
    {
      type: "why",
      title: "Por qué funciona",
      body: "El porcentaje se mide contra donde partiste. Si 80 es el 100%, cada 8 es un 10% y cada 4 un 5%. El 12 son una marca y media: 15%.",
      visual: "var-bars",
    },
    {
      type: "rule",
      title: "Bajadas y la trampa de la base",
      body: "Para bajar es la misma cuenta: de 80 a 68 baja 12 ÷ 80 = 15%. Ojo con la base: de 92 a 80 también cambia 12, pero contra 92 es 12 ÷ 92, cerca de 13%. Subir 15% y después bajar 15% no te deja donde partiste. Con base redonda, primero cuánto vale 1%: de 300 a 336, 1% de 300 = 3 y 36 ÷ 3 = 12, o sea 12%. Entre dos %, la resta da puntos, no %: un margen de 20% a 25% sube 5 puntos, y en % sube 5 ÷ 20 = 25%.",
      visual: "var-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra la división. Escribe el %.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho variaciones mezcladas, sin reloj. Si fallas, verás el camino.",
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
