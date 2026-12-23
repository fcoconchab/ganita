import type { Lesson } from "./types";

export const div35Lesson: Lesson = {
  id: "div35",
  techniqueId: "div.divisor-terminado-en-5",
  path: "nucleo",
  icon: "÷35",
  title: "Divisor terminado en 5",
  subtitle: "Dobla los dos y el divisor queda redondo",
  minutes: 6,
  targetMs: 7000,
  steps: [
    {
      type: "hook",
      title: "315 ÷ 35 se vuelve tabla",
      body: "Dobla los dos números: 630 ÷ 70. Se va un cero de cada uno y queda 63 ÷ 7 = 9.",
      visual: "div35-hook",
    },
    {
      type: "why",
      title: "Por qué funciona",
      body: "Repartir 315 en partes de 35 da la misma cantidad de partes que repartir 630 en partes de 70. Todo creció al doble, así que las partes siguen siendo 9.",
      visual: "div35-why",
    },
    {
      type: "rule",
      title: "Cuando no es exacta",
      body: "371 ÷ 35 = 742 ÷ 70. Saca un cero de abajo y corre la coma arriba: 74,2 ÷ 7 = 10,6. Sirve igual con 15, 45 y 55, que se vuelven 30, 90 y 110.",
      visual: "div35-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra la división doblada. Escribe el resultado completo.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho divisiones mezcladas, sin reloj. Usa la tecla de coma si hace falta.",
      count: 8,
    },
    {
      type: "boss",
      title: "El jefe",
      body: "Diez problemas con reloj. Necesitas 9 correctos para dominar la técnica.",
      count: 10,
      pass: 9,
      targetMs: 9000,
    },
  ],
};
