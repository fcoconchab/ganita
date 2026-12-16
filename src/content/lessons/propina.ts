import type { Lesson } from "./types";

export const propinaLesson: Lesson = {
  id: "propina",
  techniqueId: "chi.propina-y-cuenta-dividida",
  path: "banquero",
  icon: "÷n",
  title: "Propina y cuenta dividida",
  subtitle: "10% corriendo la coma y división corta",
  minutes: 6,
  targetMs: 8000,
  steps: [
    {
      type: "hook",
      title: "$84.000 más propina, entre 4",
      body: "El 10% es correr la coma: 8.400. Con propina: 84.000 + 8.400 = 92.400. Entre 4: 92.400 ÷ 4 = 23.100 cada uno.",
      visual: "propina-hook",
    },
    {
      type: "why",
      title: "El orden da lo mismo",
      body: "Sumar el 10% es multiplicar por 1,1, y dividir entre 4 se puede hacer antes o después. 84.000 ÷ 4 = 21.000 y 21.000 + 2.100 = 23.100: si la cuenta se divide justo, divide primero.",
      visual: "propina-why",
    },
    {
      type: "rule",
      title: "Cuando no da justo",
      body: "$187.400 con propina son 206.140, entre 6. 6 × 34.000 = 204.000 y sobran 2.140, unos 357 más por cabeza: cada uno pone unos $34.357. En la mesa se redondea hacia arriba a 34.400, y vale: el margen es 1%.",
      visual: "propina-rule",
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
      targetMs: 10000,
    },
  ],
};
