import type { Lesson } from "./types";

export const percapLesson: Lesson = {
  id: "percap",
  techniqueId: "mag.per-capita-y-por-unidad",
  path: "banquero",
  icon: "c/u",
  title: "Por persona y al mes",
  subtitle: "De un total enorme a una cifra que se entiende",
  minutes: 7,
  targetMs: 9000,
  steps: [
    {
      type: "hook",
      title: "3.600 millones entre 20 mil clientes",
      body: "Divide los números y después las palabras: 3.600 ÷ 20 = 180, y millones ÷ mil queda en mil. Son $180.000 por cliente al año.",
      visual: "percap-hook",
    },
    {
      type: "why",
      title: "Millones ÷ mil = mil",
      body: "Un millón es mil veces mil. Si lo repartes entre mil clientes, a cada uno le tocan mil. Por eso basta con borrar los mismos ceros arriba y abajo.",
      visual: "percap-why",
    },
    {
      type: "rule",
      title: "Las palabras se dividen igual",
      body: "Mil millones ÷ millones también queda en mil, y millones ÷ millones se cancelan. Para llevarlo al mes, divide por 12.",
      visual: "percap-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía divide los números. Tú pon los ceros que dicen las palabras.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho problemas mezclados, sin reloj. Mira si preguntan por año o por mes.",
      count: 8,
    },
    {
      type: "boss",
      title: "El jefe",
      body: "Diez problemas con reloj. Necesitas 9 correctos para dominar la técnica.",
      count: 10,
      pass: 9,
      targetMs: 11000,
    },
  ],
};
