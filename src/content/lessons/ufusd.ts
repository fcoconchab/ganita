import type { Lesson } from "./types";

export const ufusdLesson: Lesson = {
  id: "ufusd",
  techniqueId: "chi.uf-dolares",
  path: "banquero",
  icon: "UF$",
  title: "UF a dólares",
  subtitle: "Un solo número al día",
  minutes: 6,
  targetMs: 9000,
  steps: [
    {
      type: "hook",
      title: "35 UF en dólares, de un paso",
      body: "Con la UF en $41.558 y el dólar en $1.024, una UF son US$ 40,6. Entonces 35 × 40 = 1.400 y 35 × 0,6 = 21: unos US$ 1.421. Nunca pasas por pesos.",
      visual: "ufusd-hook",
    },
    {
      type: "why",
      title: "¿Cuántos dólares caben en una UF?",
      body: "Una UF del 16 de diciembre son $41.558. Ve sacando dólares de $1.023,86: caben 40 y sobra para 0,6 más. Ese 40,6 cambia poco de un día a otro: míralo en Mundo y te sirve toda la semana.",
      visual: "ufusd-why",
    },
    {
      type: "rule",
      title: "De dólares a UF, al revés",
      body: "US$ 2.000: 40 UF son 40 × 40,6 = 1.624. Sobran 376, que son unas 9,3 UF: en total 49,3. Si el dólar sube, cada UF compra menos dólares y el cociente baja.",
      visual: "ufusd-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra el cociente de hoy. Escribe el resultado y toca Listo.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho problemas mezclados, sin reloj, con la UF y el dólar de hoy.",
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
