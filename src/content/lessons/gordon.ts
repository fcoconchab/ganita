import type { Lesson } from "./types";

export const gordonLesson: Lesson = {
  id: "gordon",
  techniqueId: "fin.perpetuidad-y-gordon",
  path: "banquero",
  icon: "∞",
  title: "Renta para siempre",
  subtitle: "Flujo dividido por la tasa menos el crecimiento",
  minutes: 7,
  targetMs: 10000,
  steps: [
    {
      type: "hook",
      title: "100 al año, para siempre",
      body: "¿Cuánto vale hoy recibir 100 millones al año para siempre, con una tasa de 5%? Como 100 ÷ 5 = 20, vale 20 veces el flujo: 2.000 millones.",
      visual: "gordon-hook",
    },
    {
      type: "why",
      title: "La plata que no se toca",
      body: "Pones 2.000 al 5% y cada año salen 100. Los 2.000 siguen ahí, por eso alcanza para siempre. Con una tasa de 4% necesitas más plata para los mismos 100: 2.500.",
      visual: "gordon-why",
    },
    {
      type: "rule",
      title: "Si el flujo crece, resta",
      body: "Con tasa de 8% y un flujo que crece 3% al año, usa la diferencia: 8 − 3 = 5, y otra vez son 20 veces. El flujo es el del próximo año, y la tasa tiene que ser mayor que el crecimiento.",
      visual: "gordon-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra la tasa que queda y cuántas veces es. Escribe el valor en millones.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho problemas mezclados, sin reloj. Primero resta el crecimiento, después multiplica por las veces.",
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
