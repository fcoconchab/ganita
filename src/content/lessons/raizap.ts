import type { Lesson } from "./types";

export const raizapLesson: Lesson = {
  id: "raizap",
  techniqueId: "rai.linealizacion",
  path: "estimador",
  icon: "√39",
  title: "Raíz cuadrada aproximada",
  subtitle: "Desde el cuadrado más cercano",
  minutes: 7,
  targetMs: 10000,
  steps: [
    {
      type: "hook",
      title: "La raíz de 39, de cabeza",
      body: "El cuadrado más cercano es 36, que es 6 × 6. Sobran 3. Repártelos en el doble de 6: 3 ÷ 12 = 0,25. Te da 6,25, y la raíz real es 6,245.",
      visual: "raizap-hook",
    },
    {
      type: "why",
      title: "Dos franjas delgadas",
      body: "A un cuadrado de 6 por 6 le agregas una franja arriba y otra al lado, de 6 de largo cada una. Los 3 que sobran se reparten en 12 de largo: quedan de 0,25 de ancho. La esquina casi no pesa.",
      visual: "raizap-why",
    },
    {
      type: "rule",
      title: "Si el cuadrado queda arriba, resta",
      body: "Raíz de 252: 16 × 16 = 256, faltan 4, y 4 ÷ 32 = 0,125. Queda 15,875, y la real es 15,8745. Es la que lleva la volatilidad diaria a anual, porque el año tiene unos 252 días de bolsa.",
      visual: "raizap-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra el cuadrado más cercano y cuánto sobra o falta. Con dos decimales quedas a menos de 1%.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho problemas mezclados, sin reloj. Busca primero el cuadrado, después reparte la diferencia.",
      count: 8,
    },
    {
      type: "boss",
      title: "El jefe",
      body: "Diez problemas con reloj. Necesitas 9 correctos para dominar la técnica.",
      count: 10,
      pass: 9,
      targetMs: 12000,
    },
  ],
};
