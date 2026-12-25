import type { Lesson } from "./types";

export const dosdiezLesson: Lesson = {
  id: "dosdiez",
  techniqueId: "est.2-10",
  path: "estimador",
  icon: "1.024",
  title: "Diez dobles, mil veces",
  subtitle: "Doblar 30 veces es mil millones",
  minutes: 6,
  targetMs: 9000,
  steps: [
    {
      type: "hook",
      title: "Cada 10 dobles, tres ceros",
      body: "Doblar 10 veces es × 1.024, casi × 1.000. Con 20 llegas a un millón, con 30 a mil millones y con 40 a un billón.",
      visual: "dosdiez-hook",
    },
    {
      type: "why",
      title: "El 24 que olvidas se junta",
      body: "En cada escalón dejas afuera un 2,4%. A los 10 dobles casi no se nota y a los 40 ya es un 10%. Por eso el método siempre queda un poco corto, nunca largo.",
      visual: "dosdiez-why",
    },
    {
      type: "rule",
      title: "De ida y de vuelta",
      body: "35 dobles: 30 son mil millones y los otros 5 son × 32. Unos 32 mil millones, y el real es 34,36. De 500 a 2 millones creció × 4.000: × 4 son 2 dobles y × 1.000 son 10. Se dobló 12 veces.",
      visual: "dosdiez-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía separa los dieces de lo que queda.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho problemas mezclados, sin reloj: cuánto da y cuántas veces se dobló.",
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
