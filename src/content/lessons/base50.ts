import type { Lesson } from "./types";

export const base50Lesson: Lesson = {
  id: "base50",
  techniqueId: "mul.base-de-referencia-50-200-30",
  path: "vedico",
  icon: "50",
  title: "Base 50, 200 o 1.000",
  subtitle: "48 × 47 mirado desde el 50",
  minutes: 7,
  targetMs: 9000,
  steps: [
    {
      type: "hook",
      title: "48 × 47 desde el 50",
      body: "A 48 le faltan 2 para 50 y a 47 le faltan 3. En cruz: 48 − 3 = 45, y 45 × 50 = 2.250. Suma 2 × 3 = 6: 2.256.",
      visual: "base50-hook",
    },
    {
      type: "why",
      title: "La base cercana, con otro redondo",
      body: "A un cuadrado de 50 × 50 le quitas una franja de 2 y otra de 3: queda 50 × 45. La esquina de 2 × 3 se quitó dos veces, así que vuelve una: + 6.",
      visual: "base50-why",
    },
    {
      type: "rule",
      title: "Cualquier redondo sirve",
      body: "204 × 207: 204 + 7 = 211, por 200 son 42.200, más 4 × 7 = 28: 42.228. Con 1.000 solo pegas, en tres cifras: 996 × 993 es 989 | 028. Para × 50, toma la mitad y agrega dos ceros.",
      visual: "base50-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra la cuenta en cruz, la base y lo que se suma.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho problemas mezclados, sin reloj. Primero busca el redondo que sirve para los dos.",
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
