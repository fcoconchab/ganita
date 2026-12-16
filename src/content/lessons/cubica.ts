import type { Lesson } from "./types";

export const cubicaLesson: Lesson = {
  id: "cubica",
  techniqueId: "rai.raiz-cubica-de-un-cubo-perfecto",
  path: "shows",
  icon: "∛",
  title: "Raíz cúbica",
  subtitle: "La última cifra y los miles: dos cifras en dos segundos",
  minutes: 8,
  targetMs: 6000,
  steps: [
    {
      type: "hook",
      title: "∛300.763 en dos segundos",
      body: "Termina en 3, y el único cubo que termina en 3 es 7³ = 343: la raíz termina en 7. Tapa las últimas 3 cifras: queda 300, entre 6³ = 216 y 7³ = 343. Empieza con 6. Es 67.",
      visual: "cub-hook",
    },
    {
      type: "why",
      title: "Por qué funciona",
      body: "La última cifra de un cubo depende solo de la última cifra de la raíz, y los diez cubos del 0 al 9 terminan en cifras distintas: la terminación delata la raíz. Y como 67 está entre 60 y 70, su cubo está entre 216 mil y 343 mil: los miles dicen la primera cifra.",
      visual: "cub-ends",
    },
    {
      type: "rule",
      title: "Con 4 y 5 cifras, igual",
      body: "∛39.304: termina en 4, la raíz termina en 4. Tapa 3 cifras: queda 39, entre 3³ = 27 y 4³ = 64. Empieza con 3: es 34. Si lo que queda es justo un cubo, ese manda: ∛1.331 deja 1, que es 1³, y da 11.",
      visual: "cub-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra la terminación y entre qué cubos cae lo que queda. Escribe la raíz.",
      count: 4,
      hard: [false, false, true, false],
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
      targetMs: 8000,
    },
  ],
};
