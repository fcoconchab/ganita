import type { Lesson } from "./types";

export const soltarLesson: Lesson = {
  id: "soltar",
  techniqueId: "mem.decir-los-parciales-en-voz-alta",
  path: "benjamin",
  icon: "∑",
  title: "Decir y soltar",
  subtitle: "Un solo número en la cabeza",
  minutes: 7,
  targetMs: 8000,
  steps: [
    {
      type: "hook",
      title: "347 × 6, un número a la vez",
      body: "300 × 6 = 1.800. Dilo y suéltalo. Suma 40 × 6 = 240: vas en 2.040. Suma 7 × 6 = 42: 2.082. En ningún momento guardaste más de un número.",
      visual: "soltar-hook",
    },
    {
      type: "why",
      title: "Por qué funciona",
      body: "La cabeza sostiene unas 4 cosas a la vez. La cuenta escrita, hecha de memoria, guarda cifras sueltas al revés y además las llevadas: se cae. Sumando cada parte al total y soltándola, guardas una sola cosa, y desde el primer paso sabes que son unos 2.000.",
      visual: "soltar-why",
    },
    {
      type: "rule",
      title: "Con 4 cifras, igual",
      body: "2.347 × 6: 2.000 × 6 = 12.000. Suma 1.800: 13.800. Suma 240: 14.040. Suma 42: 14.082. Más pasos, pero siempre un solo número en la cabeza. Decirlo en voz baja ayuda a no perderlo.",
      visual: "soltar-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con la pizarra",
      body: "Escribe el total que llevas después de cada parte; los parciales quedan a la vista. Al final, el resultado.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora se borran",
      body: "Ocho problemas sin reloj. Escribes el total que llevas y se borra al segundo: guárdalo tú.",
      count: 8,
    },
    {
      type: "boss",
      title: "El jefe",
      body: "Diez problemas con reloj, solo el resultado. Necesitas 9 correctos.",
      count: 10,
      pass: 9,
      targetMs: 10000,
    },
  ],
};
