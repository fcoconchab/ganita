import type { Lesson } from "./types";

export const quintaLesson: Lesson = {
  id: "quinta",
  techniqueId: "rai.raiz-quinta-de-una-potencia-perfecta",
  path: "shows",
  icon: "⁵√",
  title: "Raíz quinta",
  subtitle: "La raíz termina igual que el número",
  minutes: 8,
  targetMs: 8000,
  steps: [
    {
      type: "hook",
      title: "Raíz quinta de 8 cifras",
      body: "⁵√69.343.957: la raíz quinta termina en la misma cifra que el número, 7. Tapa las últimas 5 cifras: queda 693, entre 3⁵ = 243 y 4⁵ = 1.024. Empieza con 3. Es 37.",
      visual: "quin-hook",
    },
    {
      type: "why",
      title: "Por qué termina igual",
      body: "Elevar a la quinta nunca cambia la última cifra: 2⁵ = 32, 3⁵ = 243, 7⁵ = 16.807. Pasa con las diez cifras, así que la terminación ya es la respuesta. Y como 37 está entre 30 y 40, su quinta está entre 243 y 1.024 seguidos de cinco ceros: por eso se tapan 5 cifras.",
      visual: "quin-ends",
    },
    {
      type: "rule",
      title: "Las ocho anclas",
      body: "32, 243, 1.024, 3.125, 7.776, 16.807, 32.768 y 59.049. De 1.024 en adelante bastan los miles: 1, 3, 8, 17, 33 y 59. ⁵√2.073.071.593: tapa 5 cifras, queda 20.730, entre 17 y 33 mil. Empieza con 7, termina en 3: es 73.",
      visual: "quin-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra la terminación y entre qué quintas cae lo que queda. Escribe la raíz.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho raíces, sin reloj. Si fallas, verás el camino.",
      count: 8,
    },
    {
      type: "boss",
      title: "El jefe",
      body: "Diez raíces con reloj. Necesitas 9 correctas para dominar el show.",
      count: 10,
      pass: 9,
      targetMs: 10000,
    },
  ],
};
