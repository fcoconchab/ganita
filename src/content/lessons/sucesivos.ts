import type { Lesson } from "./types";

export const sucesivosLesson: Lesson = {
  id: "sucesivos",
  techniqueId: "fin.cambios-sucesivos-a-b-ab",
  path: "banquero",
  icon: "%+%",
  title: "Dos cambios seguidos",
  subtitle: "Suma los dos y agrega el producto",
  minutes: 7,
  targetMs: 8000,
  steps: [
    {
      type: "hook",
      title: "+20% y luego +10% no es 30%",
      body: "Suma los dos y agrega el 20% de 10: 20 + 10 + 2 = 32. En total sube 32%, porque el segundo cambio cae sobre algo que ya creció.",
      visual: "sucesivos-hook",
    },
    {
      type: "why",
      title: "El pedazo de la esquina",
      body: "Un cuadrado de 100 crece 20 hacia el lado y 10 hacia arriba. Las franjas suman 30, y en la esquina aparece un pedazo más: 20% de 10 = 2.",
      visual: "sucesivos-why",
    },
    {
      type: "rule",
      title: "Con bajas, mira los signos",
      body: "Si los signos son distintos, el producto se resta: +20% y luego −20% queda en −4%, no en 0. Si son dos bajas, se devuelve: descuentos de 30% y luego 20% son 50 − 6 = 44, no 50.",
      visual: "sucesivos-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra la suma y el producto, con su signo. Escribe el total: si sube o baja ya lo dice la pregunta.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho problemas mezclados, sin reloj. Primero la suma, después el producto.",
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
