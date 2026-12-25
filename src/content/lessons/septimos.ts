import type { Lesson } from "./types";

export const septimosLesson: Lesson = {
  id: "septimos",
  techniqueId: "div.septimos-ciclicos",
  path: "shows",
  icon: "1/7",
  title: "Séptimos",
  subtitle: "3/7 es 42,86%, sin dividir",
  minutes: 6,
  targetMs: 7000,
  steps: [
    {
      type: "hook",
      title: "Una sola rueda: 142.857",
      body: "1/7 es 0,142857 y se repite. 3/7 tiene las mismas cifras en la misma ronda, pero parte en el 4: 0,428571. En %, 42,86.",
      visual: "septimos-hook",
    },
    {
      type: "why",
      title: "Hay seis restos y dan la vuelta",
      body: "Al dividir por 7 solo puede sobrar de 1 a 6. Cada resto decide la cifra que viene, y pasan los seis antes de repetirse. Por eso todos los séptimos caminan por la misma rueda.",
      visual: "septimos-why",
    },
    {
      type: "rule",
      title: "¿Dónde parte?",
      body: "Ordena las cifras: 1, 2, 4, 5, 7, 8. 5/7 parte en la quinta, el 7: 0,714285, o sea 71,43%. Y 23 ÷ 7 es 3 y 2/7: 3,2857, redondeado 3,29.",
      visual: "septimos-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra con qué cifra parte. Redondea a 2 decimales y toca Listo.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho problemas mezclados, sin reloj: séptimos en % y divisiones por 7.",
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
