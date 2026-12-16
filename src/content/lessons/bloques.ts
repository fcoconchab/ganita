import type { Lesson } from "./types";

export const bloquesLesson: Lesson = {
  id: "bloques",
  techniqueId: "mem.bloques-de-3-digitos",
  path: "banquero",
  icon: "000",
  title: "Bloques de 3 cifras",
  subtitle: "Guardar un número grande sin perderlo",
  minutes: 6,
  targetMs: 5000,
  steps: [
    {
      type: "hook",
      title: "4.380.000 son 2 cosas, no 7",
      body: "Siete cifras sueltas no caben en la cabeza. Dicho por bloques es \"4 millones 380 mil\": dos bloques con nombre. El punto de miles marca dónde corta cada bloque.",
      visual: "bloques-hook",
    },
    {
      type: "why",
      title: "Por qué funciona",
      body: "La cabeza guarda unas 4 cosas, pero cada cosa puede ser grande si tiene nombre. 4, 3, 8, 0, 0, 0, 0 son 7 cosas; \"4 millones\" y \"380 mil\" son 2. Agrupar de a 3 cifras es la misma idea que usan los números de teléfono.",
      visual: "bloques-why",
    },
    {
      type: "rule",
      title: "Cada bloque lleva 3 cifras",
      body: "\"12 millones 40 mil 5\" no es 12.405: después de los millones vienen siempre dos bloques de 3 cifras. 40 mil se escribe 040 y 5 se escribe 005: 12.040.005. Es el error de dígitos bien, ceros mal.",
      visual: "bloques-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "Escucha el número en tu cabeza y escríbelo en cifras.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho números mezclados, sin reloj. Si fallas, verás los bloques.",
      count: 8,
    },
    {
      type: "boss",
      title: "El jefe",
      body: "Diez números con reloj. Necesitas 9 correctos.",
      count: 10,
      pass: 9,
      targetMs: 7000,
    },
  ],
};
