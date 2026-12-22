import type { Lesson } from "./types";

// Show del cuadrado mágico. Las cuentas de los textos se verifican en tests/lessons.test.ts y tests/magico.test.ts.
export const magicoLesson: Lesson = {
  id: "magico",
  techniqueId: "mem.cuadrado-magico-4-x-4",
  path: "shows",
  icon: "4×4",
  title: "Cuadrado mágico",
  subtitle: "Te dicen un número y todo suma ese número",
  minutes: 8,
  targetMs: 12000,
  steps: [
    {
      type: "hook",
      title: "Te dicen 47 y todo suma 47",
      body: "Hay un recorrido del 1 al 16 que siempre suma 34. Como 47 − 34 = 13, a los cuatro últimos les sumas 13: quedan 26, 27, 28 y 29.",
      visual: "magico-hook",
    },
    {
      type: "why",
      title: "Cuatro colores, uno por línea",
      body: "Pinta el recorrido de a cuatro números. Cada fila, cada columna y cada diagonal toca los cuatro colores una sola vez. Si subes un color entero, todas las líneas suben lo mismo.",
      visual: "magico-why",
    },
    {
      type: "rule",
      title: "Repártelo y no se nota",
      body: "Para 87 faltan 53. Entre 4 da 13 y sobra 1. El 13 va a todas: partes en 14 y cuentas. El 1 va al último color: en la casilla 13 saltas uno, de 25 a 27.",
      visual: "magico-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con el recorrido a la vista",
      body: "Los números chicos son el recorrido. Cada color se camina igual: caballo, diagonal, caballo. Si la diagonal se sale por un borde, entra por el otro.",
      count: 6,
      hard: [false, false, true, true, true, true],
    },
    {
      type: "practice",
      title: "Ahora solo con las partidas",
      body: "Ves dónde parte cada color: 1, 5, 9 y 13. El resto del recorrido lo pones tú.",
      count: 8,
    },
    {
      type: "boss",
      title: "El jefe",
      body: "Ocho casillas con reloj. Necesitas 7 correctas. Después, el cuadrado entero se ensaya en Shows.",
      count: 8,
      pass: 7,
      targetMs: 16000,
    },
  ],
};
