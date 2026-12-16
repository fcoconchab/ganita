import type { Lesson } from "./types";

export const dolarLesson: Lesson = {
  id: "dolar",
  techniqueId: "chi.pesos-dolares",
  path: "banquero",
  icon: "US$",
  title: "Dólar y pesos",
  subtitle: "1.000 más un porcentaje chico",
  minutes: 6,
  targetMs: 8000,
  steps: [
    {
      type: "hook",
      title: "US$ 1.200 en pesos",
      body: "El dólar del 16 de diciembre es $1.023,86. Redondea a 1.025 = 1.000 + 25. 1.200 × 1.000 = 1.200.000 y 1.200 × 25 = 30.000: unos $1.230.000. El exacto es $1.228.632.",
      visual: "dolar-hook",
    },
    {
      type: "why",
      title: "El 25 es un 2,5%",
      body: "Multiplicar por 1.025 es multiplicar por 1.000 y sumar 2,5%. Al revés, dividir por 1.025 es dividir por 1.000 y restar casi lo mismo, 2,5%: el resultado se mueve menos de 0,1%.",
      visual: "dolar-why",
    },
    {
      type: "rule",
      title: "De pesos a dólares, y la UF",
      body: "$500.000 ÷ 1.000 = 500, y le restas 2,5%: 500 − 12,5 = 487,5 dólares (exacto 488,3). Una UF son unos US$ 40,6 hoy: 18 UF son unos 18 × 40,6 = 730,8 dólares.",
      visual: "dolar-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra el camino. Escribe el resultado.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho problemas con contexto, sin reloj. Si fallas, verás el camino.",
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
