import type { Lesson } from "./types";

// Hito 3b·3, Márgenes y decisiones. Las cuentas de los textos se verifican en tests/lessons.test.ts.
export const mezclaLesson: Lesson = {
  id: "mezcla",
  techniqueId: "fin.promedio-ponderado-por-mezcla",
  path: "banquero",
  icon: "Σ%",
  title: "Margen de una mezcla",
  subtitle: "Parte del menor y suma lo que falta",
  minutes: 7,
  targetMs: 8000,
  steps: [
    {
      type: "hook",
      title: "70% al 30% y 30% al 10%",
      body: "Una tienda vende 70% en ropa con margen de 30% y 30% en accesorios con margen de 10%. El margen total no es 20%, el promedio simple: parte del menor, 10, y suma 70% de la diferencia de 20 puntos. 10 + 14 = 24, o sea 24%.",
      visual: "mezcla-hook",
    },
    {
      type: "why",
      title: "Cada peso aporta su margen",
      body: "De cada $100 en ventas, 70 ganan 30% y 30 ganan 10%: 70 × 0,3 = 21 y 30 × 0,1 = 3, en total 24 de cada 100. Partir del menor es lo mismo con menos cuentas: todo gana al menos 10, y el 70% gana 20 puntos más.",
      visual: "mezcla-why",
    },
    {
      type: "rule",
      title: "Con tres líneas, peso por margen",
      body: "Con 50% al 40%, 30% al 20% y 20% al 10%: 20 + 6 + 2 = 28, o sea 28%. Los pesos tienen que sumar 100. Si cambia la mezcla y no los márgenes, el total se mueve hacia la línea que crece.",
      visual: "mezcla-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra el primer paso. Escribe el resultado exacto.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho problemas sin reloj. La respuesta va en %, con un decimal si hace falta.",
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
