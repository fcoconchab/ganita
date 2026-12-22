import type { Lesson } from "./types";

// Hito 6·2, Verificar. Las cuentas de los textos se verifican en tests/lessons.test.ts y tests/verificar.test.ts.
export const filtroLesson: Lesson = {
  id: "filtro",
  techniqueId: "pru.descartar-alternativas",
  path: "estimador",
  icon: "✓",
  title: "Descartar alternativas",
  subtitle: "Por tamaño y última cifra, sin hacer la cuenta",
  minutes: 5,
  targetMs: 6000,
  steps: [
    {
      type: "hook",
      title: "387 × 42 sin hacer la cuenta",
      body: "Primero el tamaño: 400 × 40 = 16.000, así que caen 1.624 y 162.544. Después la última cifra: 7 × 2 = 14, termina en 4, y cae 16.258. Queda 16.254.",
      visual: "filtro-hook",
    },
    {
      type: "why",
      title: "Por qué basta la última cifra",
      body: "387 × 42 = 15.960 + 280 + 14. Todo lo que lleva decenas termina en 0; la última cifra sale solo de 7 × 2. El tamaño mira el comienzo y la última cifra mira el final: son dos pruebas distintas.",
      visual: "filtro-why",
    },
    {
      type: "rule",
      title: "Si todas son del mismo porte",
      body: "En 612 × 47 las cuatro tienen 5 cifras. Estima igual: 600 × 50 = 30.000 saca 17.264 y 44.584. Y 2 × 7 = 14 saca 28.768. Queda 28.764. La última cifra también sirve en sumas y restas.",
      visual: "filtro-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra el tamaño y la última cifra. Toca la alternativa que queda.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho cuentas con 4 alternativas, sin reloj.",
      count: 8,
    },
    {
      type: "boss",
      title: "El jefe",
      body: "Diez cuentas con reloj. Necesitas 9 para dominar la técnica.",
      count: 10,
      pass: 9,
      targetMs: 9000,
    },
  ],
};
