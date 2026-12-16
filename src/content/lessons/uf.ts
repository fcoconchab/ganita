import type { Lesson } from "./types";

export const ufLesson: Lesson = {
  id: "uf",
  techniqueId: "chi.uf-pesos",
  path: "banquero",
  icon: "UF",
  title: "UF y pesos",
  subtitle: "Un ancla redonda y la distributiva",
  minutes: 6,
  targetMs: 8000,
  steps: [
    {
      type: "hook",
      title: "35 UF en pesos",
      body: "La UF del 16 de diciembre es $41.558. Redondea a 41.600 = 40.000 + 1.600. 35 × 40.000 = 1.400.000 y 35 × 1.600 = 56.000: unos $1.456.000. El exacto es $1.454.531.",
      visual: "uf-hook",
    },
    {
      type: "why",
      title: "Por qué basta un ancla",
      body: "La UF sube unos pocos pesos al día: en diciembre, unos 8 diarios. Redondear 41.558 a 41.600 mueve el resultado 0,1%, menos de lo que la UF cambia en un mes. En la pestaña Mundo está el ancla de cada día.",
      visual: "uf-why",
    },
    {
      type: "rule",
      title: "De pesos a UF",
      body: "$2.500.000 en UF: ¿cuántas veces cabe 41.600? 41.600 × 60 = 2.496.000 y sobran 4.000, una décima de UF. Unas 60,1 UF; el exacto es 60,16. Se acepta a menos de 1%.",
      visual: "uf-rule",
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
