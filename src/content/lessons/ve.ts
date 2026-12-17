import type { Lesson } from "./types";

// Hito 3b·3, Márgenes y decisiones. Las cuentas de los textos se verifican en tests/lessons.test.ts.
export const veLesson: Lesson = {
  id: "ve",
  techniqueId: "pru.valor-esperado",
  path: "banquero",
  icon: "VE",
  title: "Valor esperado",
  subtitle: "“Y” multiplica, “o” suma",
  minutes: 7,
  targetMs: 8000,
  steps: [
    {
      type: "hook",
      title: "¿Cuánto vale una licitación?",
      body: "Hay 60% de pasar a la final y 50% de ganarla, y el contrato vale $800 millones. Las dos cosas tienen que pasar: 60% × 50% = 30%. Y 30% de 800 = 240: esa licitación vale $240 millones hoy.",
      visual: "ve-hook",
    },
    {
      type: "why",
      title: "Piensa en 100 intentos",
      body: "De 100 licitaciones iguales, 60 llegan a la final y ganas la mitad: 30 contratos. 30 × 800 = 24.000, repartidos en 100 intentos: 240 por intento. Eso es el valor esperado: lo que deja en promedio cada vez.",
      visual: "ve-why",
    },
    {
      type: "rule",
      title: "Con escenarios, “o” suma",
      body: "Si 70% de las veces vendes en 300 y 30% en 100: 70% × 300 = 210 y 30% × 100 = 30, en total 240. Los % de los escenarios suman 100. Si intentarlo cuesta, réstalo al final.",
      visual: "ve-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra el primer paso. Escribe el resultado exacto.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho problemas sin reloj, en millones.",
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
