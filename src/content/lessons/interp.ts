import type { Lesson } from "./types";

export const interpLesson: Lesson = {
  id: "interp",
  techniqueId: "est.interpolacion-lineal",
  path: "estimador",
  icon: "a·b",
  title: "Interpolar",
  subtitle: "Lo que hay entre dos datos",
  minutes: 7,
  targetMs: 11000,
  steps: [
    {
      type: "hook",
      title: "La tasa a 7 años, entre dos datos",
      body: "A 5 años es 4,6% y a 10 años es 5,2%. De 5 a 7 avanzas 2 de 5. La tasa sube 0,6 en total: 0,6 × 2 ÷ 5 = 0,24. Y 4,6 + 0,24 = 4,84. A 7 años, 4,84%.",
      visual: "interp-hook",
    },
    {
      type: "why",
      title: "Escalones iguales",
      body: "En línea recta, cada año sube lo mismo: 0,6 ÷ 5 = 0,12. Dos años son dos escalones, 0,24. Si avanzas 2/5 del camino hacia el lado, subes 2/5 del alto.",
      visual: "interp-why",
    },
    {
      type: "rule",
      title: "Si baja, se resta",
      body: "De 5% a 2 años a 4,2% a 10 años, ¿8 años? Avanzas 6 de 8, o sea 3/4. Baja 0,8 × 3/4 = 0,6: queda 4,4%. Con curvas es una aproximación: √30 entre 5 y 6 da 5,45, y el real es 5,48.",
      visual: "interp-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra qué parte del camino avanzas y cuánto cambia el total.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho problemas mezclados, sin reloj: meses, metros cuadrados y tasas.",
      count: 8,
    },
    {
      type: "boss",
      title: "El jefe",
      body: "Diez problemas con reloj. Necesitas 9 correctos para dominar la técnica.",
      count: 10,
      pass: 9,
      targetMs: 13000,
    },
  ],
};
