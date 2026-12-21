import type { Lesson } from "./types";

export const fonLesson: Lesson = {
  id: "fon",
  techniqueId: "mem.codigo-fonetico-major-system",
  path: "benjamin",
  icon: "abc",
  title: "Código fonético",
  subtitle: "Cada cifra es una consonante: un número se guarda como palabras",
  minutes: 10,
  targetMs: 4000,
  steps: [
    {
      type: "hook",
      title: "5.388 es Lima Jefe",
      body: "En 2.347² hay que guardar 5.388.000 mientras calculas 347². Cuatro cifras sueltas se pisan con las de la cuenta; dos palabras no. 53 es Lima y 88 es Jefe: el jefe de Lima te espera hasta el final.",
      visual: "fon-hook",
    },
    {
      type: "why",
      title: "Diez sonidos, uno por cifra",
      body: "Solo cuentan las consonantes, y cada una tiene su razón: la t tiene un palo, la n dos patas y la m tres. Cuatro termina en r, la L es 50 en romano, la f manuscrita tiene dos rulos como el 8 y la p es un 9 al espejo. Las vocales y la h no valen nada: por eso siempre hay una palabra.",
      visual: "fon-keys",
    },
    {
      type: "rule",
      title: "Tus 100 palabras",
      body: "Una palabra fija para cada número del 00 al 99, siempre la misma, para no inventarla en la mitad de una cuenta: 00 es Seso, 32 Mano, 74 Carro y 99 Bebé. Cuatro cifras son dos palabras: 5.232 es Luna Mano. Se lee como suena: ch, ll y rr son un solo sonido, y la c de cielo vale 0.",
      visual: "fon-pegs",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "Las consonantes que cuentan vienen destacadas. Escribe el número, o elige la palabra que lo guarda.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho preguntas: palabras sueltas, pares de palabras y números para elegir su palabra.",
      count: 8,
    },
    {
      type: "boss",
      title: "El jefe",
      body: "Diez preguntas con reloj. Necesitas 9 correctas para dominar el código.",
      count: 10,
      pass: 9,
      targetMs: 6000,
    },
  ],
};
