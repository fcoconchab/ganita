import type { Lesson } from "./types";

export const sinivaLesson: Lesson = {
  id: "siniva",
  techniqueId: "chi.sacar-el-iva",
  path: "banquero",
  icon: "−16",
  title: "Sacar el IVA",
  subtitle: "Del total al neto: resta el 16%, no el 19%",
  minutes: 6,
  targetMs: 6000,
  steps: [
    {
      type: "hook",
      title: "$35.700 con IVA: ¿y el neto?",
      body: "Con IVA, cada 100 pesos de neto se vuelven 119. 357 = 3 × 119, así que 35.700 = 300 × 119 y el neto es 300 × 100 = 30.000.",
      visual: "siniva-hook",
    },
    {
      type: "why",
      title: "Por qué el 16% y no el 19%",
      body: "El IVA es 19 de cada 119 partes del total, no 19 de cada 100: 19 ÷ 119 es casi 16%. Restar 19% al total quita de más: a $59.500 le quedarían 48.195, no 50.000.",
      visual: "siniva-why",
    },
    {
      type: "rule",
      title: "Cualquier total: resta el 16%",
      body: "16% es 10% + 5% + 1%. Con $59.500: 5.950 + 2.975 + 595 = 9.520, y 59.500 − 9.520 = 49.980. El exacto es 50.000: el atajo queda a 0,04% y la app acepta hasta 0,5%.",
      visual: "siniva-rule",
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
      targetMs: 8000,
    },
  ],
};
