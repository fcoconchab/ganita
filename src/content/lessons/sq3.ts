import type { Lesson } from "./types";

export const sq3Lesson: Lesson = {
  id: "sq3",
  techniqueId: "pot.cuadrados-de-3-y-4-digitos",
  path: "benjamin",
  icon: "3c²",
  title: "Cuadrados de 3 cifras",
  subtitle: "A la centena más cercana, y la sobra al cuadrado",
  minutes: 10,
  targetMs: 15000,
  steps: [
    {
      type: "hook",
      title: "297² en dos cuentas",
      body: "297 está a 3 de 300. Sube a 300, baja lo mismo hasta 294 y multiplica: 300 × 294 = 88.200. Suma 3 × 3 = 9: 88.209.",
      visual: "sq3-hook",
    },
    {
      type: "why",
      title: "Por qué funciona",
      body: "Es la misma franja de los cuadrados de 2 cifras, con números más grandes. 314² es un rectángulo de 300 × 328 más una esquina de 14 × 14. Y 300 × 328 es fácil: 3 × 328 = 984, con dos ceros. Total: 98.400 + 196 = 98.596.",
      visual: "sq3-area",
    },
    {
      type: "rule",
      title: "Sobras de 2 cifras",
      body: "Si la sobra pasa de 20, su cuadrado sale con la lección anterior. 347² = 300 × 394 + 47², y eso es 118.200 + 2.209 = 120.409. Cerca del mil también se sube: 962² = 1.000 × 924 + 38², que es 924.000 + 1.444 = 925.444.",
      visual: "sq3-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra el producto redondo y la sobra. Escribe los dos parciales en la pizarra y después el total.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho cuadrados sin reloj. La pizarra se borra un segundo después de cada parcial: guárdalo en la cabeza.",
      count: 8,
    },
    {
      type: "boss",
      title: "El jefe",
      body: "Diez cuadrados con reloj. Solo escribes el total: los parciales van en tu cabeza. Necesitas 9 correctos.",
      count: 10,
      pass: 9,
      targetMs: 20000,
    },
  ],
};
