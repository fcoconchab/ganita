import type { Lesson } from "./types";

export const nikLesson: Lesson = {
  id: "nik",
  techniqueId: "mul.base-cercana-nikhilam",
  path: "vedico",
  icon: "100",
  title: "Base cercana (Nikhilam)",
  subtitle: "Cerca de 100: en cruz y abajo",
  minutes: 8,
  targetMs: 5000,
  steps: [
    {
      type: "hook",
      title: "97 × 96 sin sudar",
      body: "A 97 le faltan 3 para 100 y a 96 le faltan 4. En cruz: 97 − 4 = 93. Abajo: 3 × 4 = 12. Pega los dos: 9.312.",
      visual: "nik-hook",
    },
    {
      type: "why",
      title: "Por qué funciona",
      body: "El nombre viene del sutra \"todos de 9 y el último de 10\", la regla del complemento: mide cada número por lo que le falta para 100. Un cuadrado de 100 × 100 sin una franja de 3 y otra de 4 deja 10.000 − 300 − 400 = 9.300. La esquina de 3 × 4 se quitó dos veces, así que vuelve: 9.300 + 12 = 9.312.",
      visual: "nik-area",
    },
    {
      type: "rule",
      title: "Sobre 100, se suma",
      body: "104 × 107: sobran 4 y 7. En cruz se suma: 104 + 7 = 111. Abajo: 4 × 7 = 28. Resultado: 11.128. Ojo, la derecha siempre lleva dos cifras: en 98 × 97, 98 − 3 = 95 y abajo 2 × 3 = 6, que se escribe 06: 9.506.",
      visual: "nik-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra la cuenta en cruz y la de abajo. Escribe el resultado completo.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho problemas mezclados, bajo y sobre 100, sin reloj. Si fallas, verás el camino.",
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
