import type { Lesson } from "./types";

export const volverLesson: Lesson = {
  id: "volver",
  techniqueId: "fin.subir-y-bajar-no-es-simetrico",
  path: "banquero",
  icon: "↑↓",
  title: "Volver al punto de partida",
  subtitle: "Subir 25% se deshace bajando 20%",
  minutes: 7,
  targetMs: 8000,
  steps: [
    {
      type: "hook",
      title: "Sube 25%, baja 20% y quedas igual",
      body: "100 sube 25 y llega a 125. Para volver quitas los mismos 25, pero ahora se miden contra 125: 25 ÷ 125 = 0,2. Es un 20%.",
      visual: "volver-hook",
    },
    {
      type: "why",
      title: "El mismo bloque, otra medida",
      body: "Con 4 bloques, agregar 1 es subir un cuarto. Ahora hay 5, y quitar ese mismo bloque es bajar un quinto. Subir un tercio se deshace bajando un cuarto, y así.",
      visual: "volver-why",
    },
    {
      type: "rule",
      title: "Después de caer cuesta más",
      body: "Divide por lo que quedó. Cae 20%: 20 ÷ 80 = 0,25, tiene que subir 25%. Cae 50%: tiene que subir 100%. Cae 80%: tiene que subir 400%. Por eso las pérdidas grandes son tan difíciles de recuperar.",
      visual: "volver-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra la división: lo que cambió, sobre lo que quedó. Basta con llegar a medio punto; toca Listo.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho problemas mezclados, sin reloj. Imagina siempre que partes de 100.",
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
