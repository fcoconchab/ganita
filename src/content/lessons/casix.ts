import type { Lesson } from "./types";

export const casixLesson: Lesson = {
  id: "casix",
  techniqueId: "mul.compensacion-metodo-de-resta",
  path: "benjamin",
  icon: "×89",
  title: "Multiplicar por casi redondo",
  subtitle: "Sube al redondo y devuelve lo que sobró",
  minutes: 7,
  targetMs: 7000,
  steps: [
    {
      type: "hook",
      title: "37 × 89 con el 90",
      body: "Multiplica por 90 y quita un 37: 3.330 − 37 = 3.293.",
      visual: "casix-hook",
    },
    {
      type: "why",
      title: "Por qué funciona",
      body: "El rectángulo de 37 × 90 es el de 37 × 89 con una franja de más. Esa franja mide 37 × 1 = 37. La quitas y listo.",
      visual: "casix-why",
    },
    {
      type: "rule",
      title: "Precios terminados en 990",
      body: "6 × 4.990 = 30.000 − 60 = 29.940: multiplica por 5.000 y devuelve 10 por cada uno. Con un 8 al final se devuelve el doble: 37 × 48 = 37 × 50 − 37 × 2 = 1.776.",
      visual: "casix-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra el producto redondo y lo que hay que devolver. Escribe el resultado completo.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho problemas mezclados, sin reloj. Fíjate cuánto falta para el redondo.",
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
