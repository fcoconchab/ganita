import type { Lesson } from "./types";

export const comparaLesson: Lesson = {
  id: "compara",
  techniqueId: "div.comparar-fracciones-en-cruz",
  path: "nucleo",
  icon: "a/b",
  title: "Comparar fracciones",
  subtitle: "7/9 u 11/14: multiplica en cruz",
  minutes: 6,
  targetMs: 10000,
  steps: [
    {
      type: "hook",
      title: "¿Cuál es mayor, 7/9 u 11/14?",
      body: "Cruza: 7 × 14 = 98 y 11 × 9 = 99. Gana el lado del 99: 11/14 es mayor. No hizo falta ningún decimal.",
      visual: "compara-hook",
    },
    {
      type: "why",
      title: "Es el mismo denominador",
      body: "Con 9 × 14 = 126 partes, 7/9 son 98 partes y 11/14 son 99. El 126 es igual para las dos, así que no se calcula: solo comparas los de arriba.",
      visual: "compara-why",
    },
    {
      type: "rule",
      title: "Cada producto parte de su numerador",
      body: "¿3 ventas de 8 visitas o 5 de 13? 3 × 13 = 39 y 5 × 8 = 40: mejor 5 de 13. Escribe cada producto del lado del numerador que usaste y no te equivocas.",
      visual: "compara-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra los dos productos. Toca la fracción mayor.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho pares, sin reloj. Dos productos y eliges.",
      count: 8,
    },
    {
      type: "boss",
      title: "El jefe",
      body: "Diez problemas con reloj. Necesitas 9 correctos para dominar la técnica.",
      count: 10,
      pass: 9,
      targetMs: 12000,
    },
  ],
};
