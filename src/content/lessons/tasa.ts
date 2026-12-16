import type { Lesson } from "./types";

export const tasaLesson: Lesson = {
  id: "tasa",
  techniqueId: "fin.tasa-mensual-anual",
  path: "banquero",
  icon: "×12",
  title: "Mensual a anual",
  subtitle: "Interés sobre interés: 12m + 66m²",
  minutes: 7,
  targetMs: 8000,
  steps: [
    {
      type: "hook",
      title: "1% al mes no es 12% al año",
      body: "Un crédito al 1% mensual cobra interés sobre el interés. 12 × 1 = 12, más 0,66 de corrección: 12,66% al año. El exacto es 12,68%.",
      visual: "tasa-hook",
    },
    {
      type: "why",
      title: "De dónde sale el 66",
      body: "Cada mes, el interés de los meses anteriores también gana interés. En 12 meses hay 66 pares de meses distintos (12 × 11 ÷ 2 = 66) y cada par suma m × m. Con 1%: 66 × 1 × 1 ÷ 100 = 0,66 puntos.",
      visual: "tasa-why",
    },
    {
      type: "rule",
      title: "Depósitos a 30 días",
      body: "Un depósito de ejemplo al 0,4% mensual: 12 × 0,4 = 4,8, y 66 × 0,16 ÷ 100 da 0,11. Unos 4,91% al año, igual que el exacto. Sobre 1,5% mensual la corrección se queda corta: úsala hasta ahí.",
      visual: "tasa-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra el camino. Escribe el resultado.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho problemas con contexto, sin reloj. Si fallas, verás el camino.",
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
