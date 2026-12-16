import type { Lesson } from "./types";

export const realLesson: Lesson = {
  id: "real",
  techniqueId: "fin.rentabilidad-real-fisher",
  path: "banquero",
  icon: "IPC",
  title: "Real y nominal",
  subtitle: "Restar la inflación, y un poco menos",
  minutes: 7,
  targetMs: 8000,
  steps: [
    {
      type: "hook",
      title: "8% con inflación de 4%",
      body: "Ganar 8% cuando los precios suben 4% no es ganar 4%: es un poco menos. 8 − 4 = 4, y se le resta el 4% de ese 4, que es 0,16: 3,84%. El exacto es 3,85%.",
      visual: "real-hook",
    },
    {
      type: "why",
      title: "Por qué un poco menos",
      body: "Lo real es lo que compras con tu plata: 108 pesos de mañana contra precios que pasaron de 100 a 104. La ganancia de 4 pesos se mide en precios de mañana, que subieron 4%: por eso se le resta su 4%.",
      visual: "real-why",
    },
    {
      type: "rule",
      title: "UF + x, llevado a pesos",
      body: "Un hipotecario a UF + 4% con inflación de 3,5%: 4 + 3,5 = 7,5, y se suma 4 × 3,5 ÷ 100 = 0,14. Tasa en pesos: 7,64%, exacta. Para comparar un depósito en pesos con uno en UF, lleva los dos a pesos.",
      visual: "real-rule",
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
