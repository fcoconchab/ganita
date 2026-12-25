import type { Lesson } from "./types";

export const cua100Lesson: Lesson = {
  id: "cua100",
  techniqueId: "pot.cuadrados-cerca-de-100",
  path: "vedico",
  icon: "100²",
  title: "Cuadrados cerca de 100",
  subtitle: "97² es 94 | 09",
  minutes: 6,
  targetMs: 6000,
  steps: [
    {
      type: "hook",
      title: "97² sin multiplicar 97 × 97",
      body: "A 97 le faltan 3 para 100. Quítale otros 3: 94. A la derecha, 3 × 3 = 09. Resultado: 9.409.",
      visual: "cua100-hook",
    },
    {
      type: "why",
      title: "Dos franjas que se van",
      body: "A un cuadrado de 100 × 100 le quitas dos franjas de 3: quedan 94 centenas. La esquina de 3 × 3 se quitó dos veces, así que vuelve una: 9.400 + 9.",
      visual: "cua100-why",
    },
    {
      type: "rule",
      title: "Si no cabe, se suma",
      body: "112²: 112 + 12 = 124 y 12 × 12 = 144. No cabe en dos cifras: 12.400 + 144 = 12.544. Cerca de 1.000 la derecha lleva tres: 1.007² es 1.014 y 049, o sea 1.014.049.",
      visual: "cua100-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra la izquierda y la derecha. Escribe el resultado completo.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho cuadrados mezclados, cerca de 100 y de 1.000, sin reloj.",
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
