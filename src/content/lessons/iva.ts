import type { Lesson } from "./types";

export const ivaLesson: Lesson = {
  id: "iva",
  techniqueId: "chi.agregar-iva-19",
  path: "banquero",
  icon: "+19",
  title: "Agregar IVA",
  subtitle: "Del neto al total: + 20% − 1%",
  minutes: 5,
  targetMs: 5000,
  steps: [
    {
      type: "hook",
      title: "$50.000 + IVA en dos pasos",
      body: "El 20% es la quinta parte: 10.000. El 1% es correr la coma dos lugares: 500. Neto más 20% menos 1%: 50.000 + 10.000 − 500 = 59.500.",
      visual: "iva-hook",
    },
    {
      type: "why",
      title: "Por qué funciona",
      body: "19% es 20% menos 1%, y los dos salen sin multiplicar: el 20% es dividir por 5 y el 1% es correr la coma. Sobre un neto de 100: 100 + 20 − 1 = 119.",
      visual: "iva-why",
    },
    {
      type: "rule",
      title: "Con cualquier neto",
      body: "Neto $37.800: 20% de 37.800 = 7.560 y 1% de 37.800 = 378. Total: 37.800 + 7.560 − 378 = 44.982. Escribe primero los dos bloques; a medida que dominas la técnica, la pizarra los va borrando.",
      visual: "iva-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra el camino. Escribe el resultado.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho problemas con contexto, sin reloj. Si fallas, verás el camino.",
      count: 8,
    },
    {
      type: "boss",
      title: "El jefe",
      body: "Diez problemas con reloj. Necesitas 9 correctos para dominar la técnica.",
      count: 10,
      pass: 9,
      targetMs: 7000,
    },
  ],
};
