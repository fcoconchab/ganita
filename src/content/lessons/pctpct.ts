import type { Lesson } from "./types";

export const pctpctLesson: Lesson = {
  id: "pctpct",
  techniqueId: "pru.porcentaje-de-un-porcentaje",
  path: "banquero",
  icon: "%·%",
  title: "Porcentaje de un porcentaje",
  subtitle: "30% del 40% es 12% del total",
  minutes: 6,
  targetMs: 7000,
  steps: [
    {
      type: "hook",
      title: "40% entra y 30% de esos compra",
      body: "¿Qué parte del total compra? Multiplica los dieces: 3 × 4 = 12. El 30% del 40% es 12%.",
      visual: "pctpct-hook",
    },
    {
      type: "why",
      title: "Un pedazo del pedazo",
      body: "De 100 cuadritos, el 40% son 4 columnas. El 30% de eso son 3 filas de esas 4 columnas: 3 × 4 = 12 cuadritos de los 100 de partida.",
      visual: "pctpct-why",
    },
    {
      type: "rule",
      title: "Con un cinco, y con personas",
      body: "25% del 60%: 25 × 60 = 1.500, le quitas dos ceros y queda 15%. Con 2.000 visitas, 40% agrega al carro y 25% de esos paga: 10% del total, 200 personas.",
      visual: "pctpct-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía junta los dos porcentajes. Escribe el resultado y toca Listo.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho problemas mezclados, sin reloj. Primero junta los porcentajes.",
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
