import type { Lesson } from "./types";

export const r72Lesson: Lesson = {
  id: "r72",
  techniqueId: "fin.reglas-del-72-114-y-144",
  path: "banquero",
  icon: "72",
  title: "Regla del 72",
  subtitle: "Años para duplicar: 72 ÷ la tasa",
  minutes: 6,
  targetMs: 6000,
  steps: [
    {
      type: "hook",
      title: "Al 8%, tu plata se duplica en 9 años",
      body: "Divide 72 por la tasa: 72 ÷ 8 = 9. El exacto es 9,01 años. Sirve para todo lo que crece a una tasa fija: depósitos, deudas, ventas, población.",
      visual: "r72-hook",
    },
    {
      type: "why",
      title: "Por qué 72",
      body: "Con interés compuesto cada año suma un poco más que el anterior, así que duplicar toma menos que 100 ÷ tasa. El número justo va de 70 con tasas chicas a 72 cerca de 8%. Se usa 72 porque se divide por 2, 3, 4, 6, 8, 9 y 12 sin decimales.",
      visual: "r72-why",
    },
    {
      type: "rule",
      title: "Triplicar, cuadruplicar y tasas altas",
      body: "Para triplicar usa 114 y para cuadruplicar 144: al 8%, 114 ÷ 8 = 14,25 años (exacto 14,27). Sobre 15% el 72 se queda corto y hay que subirlo: 72 + (tasa − 8) ÷ 3. Al 20% son 76, y 76 ÷ 20 = 3,8 años, igual que el exacto. Con 72 darían 3,6. Al revés, tasa × años dice el múltiplo: 8% por 12 años da 96, o sea ×2,5 (42 es ×1,5, 72 es ×2, 114 es ×3, 144 es ×4 y 168 es ×5, entre 6% y 10%). Al 10% cada año es ×1,1: 1,1 × 1,1 = 1,21.",
      visual: "r72-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra el número que toca. Escribe los años y toca Listo.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho problemas con contexto, sin reloj. Se acepta hasta 3% de diferencia con el exacto.",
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
