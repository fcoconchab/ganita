import type { Lesson } from "./types";

// Hito 3b·3, Márgenes y decisiones. Las cuentas de los textos se verifican en tests/lessons.test.ts.
export const elastLesson: Lesson = {
  id: "elast",
  techniqueId: "fin.elasticidad",
  path: "banquero",
  icon: "ε",
  title: "Elasticidad y descuentos",
  subtitle: "Cuánto volumen paga un descuento",
  minutes: 8,
  targetMs: 9000,
  steps: [
    {
      type: "hook",
      title: "¿Conviene bajar el precio 10%?",
      body: "Con margen de 50%, de cada $100 te quedan 50. Si bajas 10%, te quedan 40. Para ganar lo mismo necesitas 10 ÷ 40 = 0,25: un 25% más de volumen. Si el descuento no trae eso, pierdes plata.",
      visual: "elast-hook",
    },
    {
      type: "why",
      title: "El descuento sale entero del margen",
      body: "El precio baja 10, pero el costo no se mueve, así que los 10 salen del margen: de 50 a 40. Si vendías 100, ganabas 100 × 50 = 5.000; ahora necesitas 5.000 ÷ 40 = 125 unidades. Con margen chico duele más: con 30% de margen y 10% de descuento hace falta 50% más.",
      visual: "elast-why",
    },
    {
      type: "rule",
      title: "Con elasticidad: precio × volumen",
      body: "La elasticidad dice cuánto se mueve el volumen. Con −1,5, subir el precio 10% baja el volumen 15%, y el ingreso queda en 1,1 × 0,85 = 0,935: 93,5 por cada 100. Con cambios chicos de precio, si la elasticidad está entre 0 y −1, subir el precio sube el ingreso.",
      visual: "elast-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra el primer paso. Escribe el resultado exacto.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho problemas sin reloj: volumen para empatar o ingreso por cada $100 de hoy.",
      count: 8,
    },
    {
      type: "boss",
      title: "El jefe",
      body: "Diez problemas con reloj. Necesitas 9 correctos para dominar la técnica.",
      count: 10,
      pass: 9,
      targetMs: 11000,
    },
  ],
};
