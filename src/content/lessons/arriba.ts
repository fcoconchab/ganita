import type { Lesson } from "./types";

export const arribaLesson: Lesson = {
  id: "arriba",
  techniqueId: "sum.contar-hacia-arriba",
  path: "nucleo",
  icon: "↑",
  title: "Contar hacia arriba",
  subtitle: "832 − 467: cuánto falta desde 467",
  minutes: 6,
  targetMs: 7000,
  steps: [
    {
      type: "hook",
      title: "832 − 467 sin pedir prestado",
      body: "Haz lo que hace un cajero: parte del número chico. De 467 a 500 faltan 33 y de 500 a 832 faltan 332. 33 + 332 = 365.",
      visual: "arriba-hook",
    },
    {
      type: "why",
      title: "Restar es medir una distancia",
      body: "La resta pregunta cuánto hay entre 467 y 832. Si paras en 500, el camino queda en dos tramos: uno chico y uno que se lee solo, 332.",
      visual: "arriba-why",
    },
    {
      type: "rule",
      title: "El vuelto y las horas también",
      body: "Una cuenta de $13.640 con un billete de $20.000: 360 hasta 14.000 y 6.000 más, $6.360 de vuelto. De 9:40 a 13:15: 20 minutos hasta las 10:00, 3 horas y 15 más, 215 minutos.",
      visual: "arriba-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra dónde parar. Suma los dos tramos.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho problemas mezclados, sin reloj: restas, vueltos y horas.",
      count: 8,
    },
    {
      type: "boss",
      title: "El jefe",
      body: "Diez problemas con reloj. Necesitas 9 correctos para dominar la técnica.",
      count: 10,
      pass: 9,
      targetMs: 9000,
    },
  ],
};
