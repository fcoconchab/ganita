import type { Lesson } from "./types";

export const sq4Lesson: Lesson = {
  id: "sq4",
  techniqueId: "pot.cuadrados-de-4-digitos",
  path: "benjamin",
  icon: "4c²",
  title: "Cuadrados de 4 cifras",
  subtitle: "Al mil más cercano, con un cuadrado adentro de otro",
  minutes: 12,
  targetMs: 45000,
  steps: [
    {
      type: "hook",
      title: "4.013² casi sin esfuerzo",
      body: "4.013 está a 13 de 4.000. Baja a 4.000, sube lo mismo hasta 4.026 y multiplica: 4 × 4.026 = 16.104, con tres ceros. Suma 13 × 13 = 169: 16.104.169.",
      visual: "sq4-hook",
    },
    {
      type: "why",
      title: "Por qué funciona",
      body: "Es la franja de siempre, ahora al mil más cercano: 2.347² = 2.000 × 2.694 + 347². Lo nuevo es que la sobra tiene 3 cifras. Su cuadrado sale con la lección anterior, y adentro va uno de 2 cifras: un cuadrado dentro de otro, como muñecas rusas.",
      visual: "sq4-nest",
    },
    {
      type: "rule",
      title: "Sobre la mitad, se sube",
      body: "2.847 está más cerca de 3.000: 2.847² = 3.000 × 2.694 + 153². Primero 3 × 2.694 = 8.082, con tres ceros. Después, 153² = 100 × 206 + 53², que es 20.600 + 2.809 = 23.409. Total: 8.082.000 + 23.409 = 8.105.409.",
      visual: "sq4-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra el producto redondo y la sobra. La pizarra te pide cada parcial antes del total.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Seis cuadrados sin reloj. La pizarra se borra un segundo después de cada parcial.",
      count: 6,
    },
    {
      type: "boss",
      title: "El jefe",
      body: "Seis cuadrados con reloj y solo el total. Necesitas 5 correctos.",
      count: 6,
      pass: 5,
      targetMs: 60000,
    },
  ],
};
