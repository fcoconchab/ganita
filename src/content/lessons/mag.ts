import type { Lesson } from "./types";

export const magLesson: Lesson = {
  id: "mag",
  techniqueId: "mag.mantisa-y-potencia-por-separado",
  path: "banquero",
  icon: "10⁶",
  title: "Ceros y magnitudes",
  subtitle: "Los números por un lado, los nombres por otro",
  minutes: 7,
  targetMs: 8000,
  steps: [
    {
      type: "hook",
      title: "3,2 millones × 4.500",
      body: "Separa los números de los ceros: 3,2 × 4,5 = 14,4. Los nombres van aparte: millones por mil son mil millones. Total: 14,4 mil millones = 14.400 millones.",
      visual: "mag-hook",
    },
    {
      type: "why",
      title: "La escalera de nombres",
      body: "Cada nombre es mil veces el anterior: mil, millón, mil millones, billón. Subir un peldaño es agregar tres ceros. Ojo: el billion inglés es nuestro mil millones, y nuestro billón es un millón de millones.",
      visual: "mag-ladder",
    },
    {
      type: "rule",
      title: "Dividir magnitudes",
      body: "Divide los números y los nombres por separado: 18.000 millones ÷ 3,6 millones = 5.000, porque los millones se cancelan. Y US$ 2,5 billion son US$ 2.500 millones. Con decimales, multiplica como enteros y corre la coma: 5,6 × 3,8 = 21,28, porque 56 × 38 = 2.128 y hay 2 decimales. Para anualizar: semanal ×52 = ×50 + ×2, diario ×365 = ×400 − ×35. $2.500 a la semana son 125.000 + 5.000 = 130.000 al año.",
      visual: "mag-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra qué multiplicar. Responde en la unidad que se pide.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho problemas mezclados, sin reloj. Si fallas, verás el camino.",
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
