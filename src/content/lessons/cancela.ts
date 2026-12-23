import type { Lesson } from "./types";

export const cancelaLesson: Lesson = {
  id: "cancela",
  techniqueId: "div.por-factores-y-cancelando",
  path: "nucleo",
  icon: "×÷",
  title: "Cancelar antes",
  subtitle: "Achicar los números antes de multiplicar",
  minutes: 7,
  targetMs: 8000,
  steps: [
    {
      type: "hook",
      title: "48 × 35 ÷ 12, en otro orden",
      body: "No multipliques 48 × 35. Divide primero: 48 ÷ 12 = 4. Queda 4 × 35 = 140.",
      visual: "cancela-hook",
    },
    {
      type: "why",
      title: "Por qué funciona",
      body: "48 son 4 grupos de 12. Al dividir por 12, cada grupo se vuelve 1 y quedan 4. Multiplicar por 35 antes o después da lo mismo, pero después los números son chicos.",
      visual: "cancela-why",
    },
    {
      type: "rule",
      title: "Si no cabe entero, pártelo",
      body: "En 36 × 35 ÷ 28, el 28 no cabe justo en ninguno. Pártelo en 4 × 7: el 4 va con el 36 y el 7 con el 35. Queda 9 × 5 = 45, y nunca viste el 1.260.",
      visual: "cancela-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra qué dividir primero. Escribe el resultado completo.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho cuentas mezcladas, sin reloj. Divide antes de multiplicar.",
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
