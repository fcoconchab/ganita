import type { Lesson } from "./types";

export const calanoLesson: Lesson = {
  id: "calano",
  techniqueId: "cal.codigo-del-ano-odd-11",
  path: "shows",
  icon: "’69",
  title: "Cualquier año",
  subtitle: "El ancla del año sale con «impar suma 11» y la del siglo",
  minutes: 12,
  targetMs: 20000,
  steps: [
    {
      type: "hook",
      title: "20 de julio de 1969: domingo",
      body: "El día que el Apolo 11 llegó a la Luna. 69 es impar: 69 + 11 = 80, y la mitad es 40. 40 ÷ 7 deja 5, y de 5 a 7 faltan 2. El siglo 1900 parte en miércoles: + 2, viernes. En julio el 11 es viernes, el 18 también, y el 20 es domingo.",
      visual: "ano-hook",
    },
    {
      type: "why",
      title: "Por qué funciona",
      body: "Cada año el ancla avanza un día, porque 365 días son 52 semanas y 1 día, y en los bisiestos avanza dos. De 1900 a 1969 avanzó 69 + 17 = 86 días: 12 semanas y 2 días. «Impar suma 11» llega al mismo 2 sin dividir por 4 ni contar bisiestos.",
      visual: "ano-why",
    },
    {
      type: "rule",
      title: "Con el 2000, igual",
      body: "El siglo 2000 parte en martes. 26 es par: la mitad es 13. 13 es impar: 13 + 11 = 24. 24 ÷ 7 deja 3, y de 3 a 7 faltan 4: martes + 4, sábado. Es el ancla de 2026. Si al dividir queda 0, no se avanza nada.",
      visual: "ano-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra el día del siglo y la fecha ancla del mes. Toca el día.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Seis fechas de 1930 a 2029, sin reloj. Si fallas, verás el camino.",
      count: 6,
    },
    {
      type: "boss",
      title: "El jefe",
      body: "Seis fechas con reloj. Necesitas 5 correctas para el show.",
      count: 6,
      pass: 5,
      targetMs: 30000,
    },
  ],
};
