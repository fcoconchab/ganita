import type { Lesson } from "./types";

export const cagrLesson: Lesson = {
  id: "cagr",
  techniqueId: "fin.cagr-por-multiplo",
  path: "banquero",
  icon: "CAGR",
  title: "Del múltiplo al % anual",
  subtitle: "La regla del 72 al revés: 72 ÷ años",
  minutes: 6,
  targetMs: 6000,
  steps: [
    {
      type: "hook",
      title: "Ventas ×2 en 6 años: 12% al año",
      body: "Es la regla del 72 leída al revés: 72 ÷ 6 = 12. El exacto es 12,25%. En una entrevista basta para decir si un plan de negocios es razonable.",
      visual: "cagr-hook",
    },
    {
      type: "why",
      title: "La misma tabla, al revés",
      body: "Si al 12% algo se duplica en 6 años, duplicarse en 6 años es crecer 12% al año. Cada múltiplo tiene su número: 42 para ×1,5, 72 para ×2, 114 para ×3 y 144 para ×4 (cuadruplicar es duplicar dos veces). Divídelo por los años.",
      visual: "cagr-why",
    },
    {
      type: "rule",
      title: "Funciona hasta 15% al año",
      body: "×3 en 10 años: 114 ÷ 10 = 11,4, o sea 11,4% al año (exacto 11,61). ×1,5 en 5 años: 42 ÷ 5 = 8,4 (exacto 8,45). Si el resultado pasa de 15%, la regla se queda corta: ×3 en 3 años da 38 y el exacto es 44,2. Ahí se usa la grilla de MOIC a TIR. Y si te dan el total: ganar 44% en 2 años no es 22% al año. Busca qué número al cuadrado da 1,44: 1,2 × 1,2 = 1,44, o sea 20%.",
      visual: "cagr-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra el número del múltiplo. Escribe el % anual y toca Listo.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho problemas con contexto, sin reloj. Se acepta hasta medio punto de diferencia.",
      count: 8,
    },
    {
      type: "boss",
      title: "El jefe",
      body: "Diez problemas con reloj. Necesitas 9 correctos para dominar la técnica.",
      count: 10,
      pass: 9,
      targetMs: 8000,
    },
  ],
};
