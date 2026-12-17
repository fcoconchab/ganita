import type { Lesson } from "./types";

// Hito 3b·4, Valorar. Las cuentas de los textos se verifican en tests/lessons.test.ts.
export const evpatLesson: Lesson = {
  id: "evpat",
  techniqueId: "fin.puente-ev-patrimonio",
  path: "banquero",
  icon: "EV",
  title: "De EV a patrimonio",
  subtitle: "EV − deuda + caja, y ÷ acciones",
  minutes: 6,
  targetMs: 8000,
  steps: [
    {
      type: "hook",
      title: "EBITDA 50 a 8 veces: ¿cuánto vale la acción?",
      body: "La empresa entera vale 8 × 50 = 400: ese es el EV. Debe 120 y tiene 20 en caja, así que 400 − 120 + 20 = 300 es del accionista. Con 20 millones de acciones, 300 ÷ 20 = 15 por acción.",
      visual: "evpat-hook",
    },
    {
      type: "why",
      title: "Como una casa con hipoteca",
      body: "Una casa vale 400 y la hipoteca es 120: lo tuyo es 280. Si además tienes 20 ahorrados, tu patrimonio es 280 + 20 = 300. El EV es la casa entera; la deuda es del banco y la caja es tuya.",
      visual: "evpat-why",
    },
    {
      type: "rule",
      title: "La oferta y su prima",
      body: "Si alguien ofrece 15 por acción y en bolsa está a 12, la prima es 15 − 12 = 3, y 3 ÷ 12 = 25%. El error típico es dar vuelta los signos: la deuda resta y la caja suma.",
      visual: "evpat-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra el primer paso. Escribe el resultado exacto y toca Listo.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho problemas sin reloj: el patrimonio o el precio por acción, en millones.",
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
