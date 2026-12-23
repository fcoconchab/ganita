import type { Lesson } from "./types";

export const peLesson: Lesson = {
  id: "pe",
  techniqueId: "fin.p-e-rendimiento",
  path: "banquero",
  icon: "P/E",
  title: "Del P/E al rendimiento",
  subtitle: "P/E 20 rinde 5%: divide 100 por el múltiplo",
  minutes: 7,
  targetMs: 6000,
  steps: [
    {
      type: "hook",
      title: "Un P/E de 20 rinde 5%",
      body: "P/E es el precio dividido por la utilidad del año. Con 20, pagas 20 por cada 1 que gana la empresa. Por cada 100 que pones gana 5, porque 100 ÷ 20 = 5.",
      visual: "pe-hook",
    },
    {
      type: "why",
      title: "Veinte años de utilidad",
      body: "Con P/E 20, el precio son 20 años de la utilidad de hoy. Un año es 1 de esas 20 partes: 5%. Si el múltiplo sube, cada año es una parte más chica y el rendimiento baja.",
      visual: "pe-why",
    },
    {
      type: "rule",
      title: "La misma cuenta, de vuelta",
      body: "Para rendir 8%, 100 ÷ 8 = 12,5: pagas hasta 12,5 veces la utilidad. Si te dan precio y utilidad por acción, primero el múltiplo: 3.000 ÷ 150 = 20. Es lo que gana la empresa, no lo que te reparte.",
      visual: "pe-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra la división. Escribe el resultado, con un decimal basta, y toca Listo.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho problemas mezclados, sin reloj. Siempre es 100 dividido por lo que te dan.",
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
