import type { Lesson } from "./types";

export const linealLesson: Lesson = {
  id: "lineal",
  techniqueId: "est.1-x-1-nx",
  path: "estimador",
  icon: "n·x",
  title: "Crecer poco, varios años",
  subtitle: "Si el % es chico, multiplica por los años",
  minutes: 7,
  targetMs: 8000,
  steps: [
    {
      type: "hook",
      title: "2% por 5 años es casi 10%",
      body: "Cuando el porcentaje es chico, multiplica por los años: 5 × 2 = 10. El real es 10,41%. Mientras la suma no pase de 10%, te equivocas en medio punto o menos.",
      visual: "lineal-hook",
    },
    {
      type: "why",
      title: "Lo que falta es la esquina",
      body: "5% dos años seguidos son dos franjas de 5 y una esquina: 5% de 5 = 0,25. Con porcentajes chicos las esquinas casi no pesan, y por eso basta con sumar.",
      visual: "lineal-why",
    },
    {
      type: "rule",
      title: "Sobre 10%, agrega la mitad del cuadrado",
      body: "3% por 5 años suma 15. Saca 15% de 15 = 2,25, toma la mitad, 1,1, y agrégala: 16,1%. El real es 15,93%. Al revés también sirve: 6% en 2 años es casi 3% por año. Sobre 25%, mejor la regla del 72.",
      visual: "lineal-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra la multiplicación y, si hace falta, la corrección. Basta con llegar a medio punto.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho problemas mezclados, sin reloj. Si la suma pasa de 10, corrige.",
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
