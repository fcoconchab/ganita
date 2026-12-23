import type { Lesson } from "./types";

export const sentidoLesson: Lesson = {
  id: "sentido",
  techniqueId: "est.redondeo-compensado",
  path: "estimador",
  icon: "↑↓",
  title: "Redondear parejo",
  subtitle: "Uno sube y el otro baja",
  minutes: 6,
  targetMs: 7000,
  steps: [
    {
      type: "hook",
      title: "65 × 46: no subas los dos",
      body: "Los dos hacia arriba dan 70 × 50 = 3.500, 17% de más. Si uno baja y el otro sube, 60 × 50 = 3.000. El resultado real es 2.990.",
      visual: "sentido-hook",
    },
    {
      type: "why",
      title: "Lo que quitas se repone",
      body: "Al bajar 65 a 60 pierdes una franja de 5 × 46 = 230. Al subir 46 a 50 ganas otra de 60 × 4 = 240. Casi se cancelan.",
      visual: "sentido-why",
    },
    {
      type: "rule",
      title: "Sumas igual, divisiones al revés",
      body: "Sube el que está más cerca de su redondo de arriba; si empatan, el menor. En una suma es igual. En una división, los dos van para el mismo lado: 868 ÷ 84 ≈ 900 ÷ 90.",
      visual: "sentido-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra hacia dónde va cada uno. Se acepta hasta 5% de diferencia.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho cuentas mezcladas, sin reloj. En la división, los dos para el mismo lado.",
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
