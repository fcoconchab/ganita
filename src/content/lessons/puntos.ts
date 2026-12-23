import type { Lesson } from "./types";

export const puntosLesson: Lesson = {
  id: "puntos",
  techniqueId: "fin.puntos-porcentuales-vs-porcentaje",
  path: "banquero",
  icon: "pp",
  title: "Puntos o porcentaje",
  subtitle: "De 20% a 25% sube 5 puntos, que es 25%",
  minutes: 7,
  targetMs: 7000,
  steps: [
    {
      type: "hook",
      title: "De 20% a 25%: ¿sube 5 o 25?",
      body: "Las dos, con palabras distintas. La resta da 5 puntos. Comparado con los 20 de partida, 5 ÷ 20 = 0,25: sube 25%.",
      visual: "puntos-hook",
    },
    {
      type: "why",
      title: "Dos preguntas distintas",
      body: "De cada 100 había 20 y ahora hay 25: son 5 más de cada 100, o sea 5 puntos. Pero por cada 20 que ya había llegaron 5 nuevos: un cuarto más, 25%.",
      visual: "puntos-why",
    },
    {
      type: "rule",
      title: "La palabra decide",
      body: "Un margen de 20% que sube 10% llega a 22%. Si sube 10 puntos, llega a 30%. Cuando alguien diga solo “subió 10”, pregunta cuál de las dos es.",
      visual: "puntos-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra la cuenta que corresponde. Fíjate si la pregunta dice puntos o %.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho problemas mezclados, sin reloj. Lee la pregunta antes de calcular.",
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
