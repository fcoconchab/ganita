import type { Lesson } from "./types";

export const cruzLesson: Lesson = {
  id: "cruz",
  techniqueId: "mul.multiplicacion-cruzada-urdhva-tiryagbhyam",
  path: "vedico",
  icon: "3×3",
  title: "Multiplicación cruzada",
  subtitle: "3 cifras por 3 cifras, columna por columna",
  minutes: 15,
  targetMs: 30000,
  steps: [
    {
      type: "hook",
      title: "63 × 86 en tres columnas",
      body: "Arriba: 6 × 8 = 48. En cruz: 6 × 6 + 3 × 8 = 60. Abajo: 3 × 6 = 18. Junta de izquierda a derecha, corriendo un lugar cada vez: 48, 540 y 5.418.",
      visual: "cruz-hook",
    },
    {
      type: "why",
      title: "Por qué funciona",
      body: "Cada cifra vale según su lugar. En la grilla de 63 × 86, 60 × 80 = 4.800 son centenas. Los dos cruces son decenas y van juntos: 360 + 240 = 600. Y 3 × 6 = 18 son unidades. 4.800 + 600 + 18 = 5.418.",
      visual: "cruz-grid",
    },
    {
      type: "rule",
      title: "3 × 3 en cinco columnas",
      body: "Con 3 cifras, la grilla tiene 9 productos y 5 diagonales: cada diagonal es una columna, con 1, 2, 3, 2 y 1 productos. En 847 × 326 las columnas son 24, 28, 77, 38 y 42. Cada una corre lo anterior un lugar y se suma: 24, 268, 2.757, 27.608 y 276.122.",
      visual: "cruz-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "Primero uno de 2 × 2 y después tres de 3 × 3. La guía muestra la primera columna; en la pizarra escribes cada columna antes del total.",
      count: 4,
      hard: [false, true, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Seis de 3 × 3, sin reloj. La pizarra se borra un segundo después de cada columna.",
      count: 6,
    },
    {
      type: "boss",
      title: "El jefe",
      body: "Seis de 3 × 3 con reloj y solo el total. Necesitas 5 correctos.",
      count: 6,
      pass: 5,
      targetMs: 40000,
    },
  ],
};
