import type { Lesson } from "./types";

export const izqLesson: Lesson = {
  id: "izq",
  techniqueId: "sum.izquierda-a-derecha",
  path: "benjamin",
  icon: "+→",
  title: "Sumar desde la izquierda",
  subtitle: "Y restar también: primero lo grande",
  minutes: 6,
  targetMs: 6000,
  steps: [
    {
      type: "hook",
      title: "564 + 283, partiendo por el 200",
      body: "Suma las centenas, después las decenas y al final las unidades: 764, 844, 847. En la cabeza llevas un solo número.",
      visual: "izq-hook",
    },
    {
      type: "why",
      title: "Por qué funciona",
      body: "283 es 200 + 80 + 3, y da lo mismo en qué orden los sumes. Si partes por el 200, el primer salto ya te deja cerca: con 764 sabes que son unos 800. Partiendo por las unidades, eso lo sabes recién al final.",
      visual: "izq-why",
    },
    {
      type: "rule",
      title: "Restar es igual",
      body: "847 − 263: quita 200, después 60 y después 3. Quedan 647, 587 y 584. Nunca pides prestado: solo bajas de a una pieza.",
      visual: "izq-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra las piezas en orden. Escribe el resultado completo.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho sumas y restas mezcladas, sin reloj. Si fallas, verás el camino.",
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
