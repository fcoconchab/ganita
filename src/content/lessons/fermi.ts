import type { Lesson } from "./types";

export const fermiLesson: Lesson = {
  id: "fermi",
  techniqueId: "est.problemas-de-fermi",
  path: "estimador",
  icon: "≈$",
  title: "Tamaño de un mercado",
  subtitle: "Personas × % × veces × precio",
  minutes: 8,
  targetMs: 14000,
  steps: [
    {
      type: "hook",
      title: "¿Cuánto mueve un mercado?",
      body: "Digamos 19 millones de personas, 20% compra, 12 veces al año, a $5.000. Compran casi 4 millones y cada una gasta 60 mil: 4 × 60 = 240, en mil millones.",
      visual: "fermi-hook",
    },
    {
      type: "why",
      title: "El error está en el dato",
      body: "Redondear 3,8 a 4 mueve el resultado 5%. Pero si el 20% en verdad era 25%, pasas de 228 a 285 mil millones. Calcula rápido y gasta tu tiempo en defender el %.",
      visual: "fermi-why",
    },
    {
      type: "rule",
      title: "Una cifra basta",
      body: "Deja una sola cifra, o dos si parte con 1. Millones por mil son mil millones. 40% de 8 millones ≈ 3 millones, y a $120.000 cada una son 3 × 120 = 360, en mil millones.",
      visual: "fermi-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "Primero cuántos compran, después cuánto gasta cada uno. Se acepta hasta 10% de diferencia.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho mercados inventados, sin reloj. Dos números y un producto.",
      count: 8,
    },
    {
      type: "boss",
      title: "El jefe",
      body: "Diez problemas con reloj. Necesitas 9 correctos para dominar la técnica.",
      count: 10,
      pass: 9,
      targetMs: 16000,
    },
  ],
};
