import type { Lesson } from "./types";

export const divLesson: Lesson = {
  id: "div",
  techniqueId: "div.division-corta-de-izquierda-a-derecha",
  path: "nucleo",
  icon: "÷",
  title: "División corta",
  subtitle: "Cifra por cifra, arrastrando lo que sobra",
  minutes: 7,
  targetMs: 8000,
  steps: [
    {
      type: "hook",
      title: "1.794 ÷ 6, cifra por cifra",
      body: "El 6 cabe 2 veces en 17 y sobran 5. El 5 se pega al 9: en 59 cabe 9 veces y sobran 5. Se pega al 4: en 54 cabe 9 veces justo. Resultado: 299.",
      visual: "div-hook",
    },
    {
      type: "why",
      title: "Por qué funciona",
      body: "Dividir es repartir. 1.794 son 17 centenas, 9 decenas y 4 unidades. Las 17 centenas alcanzan para 2 a cada uno y sobran 5, que se rompen en 50 decenas: con las 9 que había son 59. Con las decenas que sobran pasa lo mismo.",
      visual: "div-why",
    },
    {
      type: "rule",
      title: "Divisor de dos cifras: por factores",
      body: "Si el divisor se parte en dos factores chicos, divide dos veces: 784 ÷ 56 = 784 ÷ 7 ÷ 8, porque 56 = 7 × 8. Primero 784 ÷ 7 = 112 y después 112 ÷ 8 = 14.",
      visual: "div-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra el primer paso. Escribe el resultado completo.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho divisiones mezcladas, sin reloj. Si fallas, verás el camino.",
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
