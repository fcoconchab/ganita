import type { Lesson } from "./types";

export const calLesson: Lesson = {
  id: "cal",
  techniqueId: "cal.doomsday-conway",
  path: "shows",
  icon: "31",
  title: "Fechas de este año",
  subtitle: "Diez fechas caen el mismo día de la semana; el resto se cuenta desde ahí",
  minutes: 10,
  targetMs: 8000,
  steps: [
    {
      type: "hook",
      title: "El 18 de septiembre, en 3 segundos",
      body: "En 2026, el 5 de septiembre es sábado. Dos semanas después también: 5 + 14 = 19, sábado. El 18 es el día anterior: viernes.",
      visual: "cal-hook",
    },
    {
      type: "why",
      title: "Por qué funciona",
      body: "Del 4/4 al 6/6 hay 63 días: 9 semanas justas. Lo mismo del 6/6 al 8/8, del 8/8 al 10/10 y del 10/10 al 12/12. Por eso caen el mismo día de la semana, cualquier año. Ese día es el ancla del año: en 2026, sábado.",
      visual: "cal-anchors",
    },
    {
      type: "rule",
      title: "Los otros siete meses",
      body: "9/5 y 5/9, 7/11 y 11/7: trabajas de 9 a 5 en el 7‑Eleven. Enero el 3 (el 4 si el año es bisiesto), febrero su último día y marzo el 14. Desde el ancla suma semanas y después los días que falten: el 25 de diciembre es 12 + 14 = 26 menos 1, viernes.",
      visual: "cal-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra el ancla del año y la fecha ancla del mes. Toca el día.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho fechas de este año, sin reloj. Si fallas, verás el camino.",
      count: 8,
    },
    {
      type: "boss",
      title: "El jefe",
      body: "Diez fechas con reloj. Necesitas 9 correctas para dominar el calendario del año.",
      count: 10,
      pass: 9,
      targetMs: 12000,
    },
  ],
};
