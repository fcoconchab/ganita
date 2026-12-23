import type { Lesson } from "./types";

export const raiz2Lesson: Lesson = {
  id: "raiz2",
  techniqueId: "rai.raiz-de-un-cuadrado-perfecto",
  path: "shows",
  icon: "√",
  title: "Raíz cuadrada exacta",
  subtitle: "De 5.329 a 73, de una mirada",
  minutes: 7,
  targetMs: 8000,
  steps: [
    {
      type: "hook",
      title: "√5.329 en tres miradas",
      body: "Tapa las dos últimas cifras: 53 está entre 7 × 7 = 49 y 8 × 8 = 64, parte con 7. Termina en 9: es 73 o 77. Y 53 es menos que 7 × 8 = 56: la menor, 73.",
      visual: "raiz2-hook",
    },
    {
      type: "why",
      title: "El 75 parte el tramo en dos",
      body: "Entre 73 y 77 está el 75, y su cuadrado ya lo sabes: 7 × 8 = 56 y pega 25, 5.625. Como 5.329 es menos, la raíz está antes del 75.",
      visual: "raiz2-why",
    },
    {
      type: "rule",
      title: "Dos finales posibles",
      body: "La última cifra deja dos candidatos que suman 10, salvo el 5. Con 5 cifras es igual: en √15.129, 151 pasa de 12 × 12 = 144 pero no llega a 12 × 13 = 156. Es 123.",
      visual: "raiz2-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra los dos candidatos y con qué comparar.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho raíces mezcladas, sin reloj. Decena, final y comparar.",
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
