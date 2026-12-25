// Las estimaciones del simulacro de entrevista: un total que se arma con 3 o 4 supuestos y se compara con el dato real.
// El total sale del banco de la calibración (datos.ts, con su fuente). Los supuestos del medio no son datos: son un
// camino razonable, y tests/simulacro.test.ts exige que el camino sensato quede cerca del real y que un supuesto malo
// se note. Para sumar una estimación basta agregarla acá (y grabar la pregunta: scripts/voz/README.md).

export interface EstOption {
  /** como se lee: "7 millones", "1 de cada 25" */
  text: string;
  /** cuánto pesa en la cuenta */
  v: number;
  /** como va en la cuenta, si no es igual al texto: "15%" */
  calc?: string;
}

export interface EstFactor {
  label: string;
  /** el primero parte la cuenta; los demás multiplican o dividen */
  op: "×" | "÷";
  /** de menor a mayor; con una sola opción, viene dado */
  options: EstOption[];
  /** la sensata */
  good: number;
  /** cómo se llega a ese supuesto sin saberlo de memoria */
  why: string;
}

export interface EstDef {
  /** el dato real, por su id en datos.ts */
  id: string;
  /** lo que pregunta quien entrevista */
  ask: string;
  /** en qué se responde; con "millones" también vale la cifra entera */
  unit?: "millones";
  /** la cuenta sale en unidades y al final se pasa a millones */
  ones?: boolean;
  factors: EstFactor[];
}

const M = 1e6;
const DAYS: EstFactor = { label: "Días al año", op: "×", options: [{ text: "360", v: 360 }], good: 0, why: "365 redondeado, para multiplicar fácil." };
const WORLD: EstFactor = {
  label: "Personas en el mundo", op: "×", good: 1, why: "Un ancla para memorizar: somos unos 8.000 millones.",
  options: [{ text: "1.000 millones", v: 1000, calc: "1.000" }, { text: "8.000 millones", v: 8000, calc: "8.000" }, { text: "30.000 millones", v: 30_000, calc: "30.000" }],
};

export const ESTIMACIONES: EstDef[] = [
  {
    id: "metro-viajes", ask: "¿Cuántos viajes se hacen al año en el Metro de Santiago?", unit: "millones",
    factors: [
      { label: "Personas en la región", op: "×", good: 1, why: "La Región Metropolitana tiene 7,4 millones: 4 de cada 10 habitantes de Chile.", options: [{ text: "2 millones", v: 2, calc: "2" }, { text: "7 millones", v: 7, calc: "7" }, { text: "20 millones", v: 20, calc: "20" }] },
      { label: "Lo usan en un día cualquiera", op: "×", good: 1, why: "Hay auto, micro, teletrabajo, niños y comunas sin Metro. La mitad de la región sería demasiado.", options: [{ text: "2%", v: 0.02 }, { text: "15%", v: 0.15 }, { text: "50%", v: 0.5 }] },
      { label: "Viajes de cada uno al día", op: "×", good: 0, why: "Ida y vuelta.", options: [{ text: "2", v: 2 }] },
      DAYS,
    ],
  },
  {
    id: "nacimientos", ask: "¿Cuántas personas nacen al año en Chile?",
    factors: [
      { label: "Personas en Chile", op: "×", good: 1, why: "El Censo 2024 contó 18,5 millones.", options: [{ text: "5 millones", v: 5 * M }, { text: "18 millones", v: 18 * M }, { text: "60 millones", v: 60 * M }] },
      { label: "Mujeres de 15 a 45 años", op: "×", good: 1, why: "La mitad son mujeres y esos 30 años son algo más de un tercio de la vida: cerca de 20%.", options: [{ text: "5%", v: 0.05 }, { text: "20%", v: 0.2 }, { text: "50%", v: 0.5 }] },
      { label: "Tienen un hijo ese año", op: "÷", good: 1, why: "Con poco más de un hijo en esos 30 años, en un año cualquiera le toca a 1 de cada 25.", options: [{ text: "1 de cada 5", v: 5, calc: "5" }, { text: "1 de cada 25", v: 25, calc: "25" }, { text: "1 de cada 100", v: 100, calc: "100" }] },
    ],
  },
  {
    id: "aeropuerto-scl", ask: "¿Cuántos pasajeros pasan al año por el aeropuerto de Santiago?", unit: "millones", ones: true,
    factors: [
      { label: "Vuelos por hora", op: "×", good: 1, why: "Entre llegadas y salidas, uno cada 3 minutos. Cien por hora sería uno cada 36 segundos.", options: [{ text: "5", v: 5 }, { text: "20", v: 20 }, { text: "100", v: 100 }] },
      { label: "Horas al día", op: "×", good: 0, why: "Funciona de noche también.", options: [{ text: "24", v: 24 }] },
      { label: "Pasajeros por vuelo", op: "×", good: 1, why: "Un avión de un pasillo lleva unos 180 asientos y va casi lleno.", options: [{ text: "50", v: 50 }, { text: "150", v: 150 }, { text: "400", v: 400 }] },
      DAYS,
    ],
  },
  {
    id: "vehiculos", ask: "¿Cuántos autos con permiso de circulación hay en Chile?", unit: "millones",
    factors: [
      { label: "Personas en Chile", op: "×", good: 1, why: "El Censo 2024 contó 18,5 millones.", options: [{ text: "5 millones", v: 5, calc: "5" }, { text: "18 millones", v: 18, calc: "18" }, { text: "60 millones", v: 60, calc: "60" }] },
      { label: "Personas por hogar", op: "÷", good: 1, why: "El Censo da 2,8: con 3 la cuenta sale sola.", options: [{ text: "1", v: 1 }, { text: "3", v: 3 }, { text: "6", v: 6 }] },
      { label: "Autos por hogar", op: "×", good: 1, why: "Hay hogares sin auto y otros con dos, más los de empresas. Uno por hogar es un buen centro.", options: [{ text: "0,3", v: 0.3 }, { text: "1", v: 1 }, { text: "3", v: 3 }] },
    ],
  },
  {
    id: "escolares", ask: "¿Cuántos escolares hay en Chile?", unit: "millones",
    factors: [
      { label: "Personas en Chile", op: "×", good: 1, why: "El Censo 2024 contó 18,5 millones.", options: [{ text: "5 millones", v: 5, calc: "5" }, { text: "18 millones", v: 18, calc: "18" }, { text: "60 millones", v: 60, calc: "60" }] },
      { label: "Años de vida", op: "÷", good: 0, why: "Repartidos en 80 años, da cuánta gente hay de cada edad.", options: [{ text: "80", v: 80 }] },
      { label: "Años en el colegio", op: "×", good: 1, why: "De prekínder a cuarto medio son 14.", options: [{ text: "5", v: 5 }, { text: "14", v: 14 }, { text: "40", v: 40 }] },
    ],
  },
  {
    id: "coca-cola", ask: "¿Cuántas porciones de sus bebidas vende Coca-Cola al día en el mundo?", unit: "millones",
    factors: [
      WORLD,
      { label: "Toman una ese día", op: "×", good: 1, why: "Cuenta agua, jugos y café de la marca, pero la mayoría pasa el día sin ninguna: 1 de cada 4.", options: [{ text: "2%", v: 0.02 }, { text: "25%", v: 0.25 }, { text: "80%", v: 0.8 }] },
      { label: "Porciones de cada uno", op: "×", good: 0, why: "Una, para partir simple.", options: [{ text: "1", v: 1 }] },
    ],
  },
  {
    id: "autos-mundo", ask: "¿Cuántos autos se fabrican al año en el mundo?", unit: "millones",
    factors: [
      WORLD,
      { label: "Personas por cada auto", op: "÷", good: 1, why: "En Chile hay casi uno cada 3 personas; en India y África, muchos menos. 5 es un buen promedio.", options: [{ text: "1", v: 1 }, { text: "5", v: 5 }, { text: "50", v: 50 }] },
      { label: "Años que dura un auto", op: "÷", good: 1, why: "Si dura 16 años, cada año se reemplaza uno de cada 16.", options: [{ text: "3", v: 3 }, { text: "16", v: 16 }, { text: "60", v: 60 }] },
    ],
  },
  {
    id: "netflix", ask: "¿Cuántas suscripciones tiene Netflix en el mundo?", unit: "millones",
    factors: [
      WORLD,
      { label: "Personas por hogar", op: "÷", good: 1, why: "La cuenta es por casa, no por persona. Con 4 por casa, la división sale sola.", options: [{ text: "1", v: 1 }, { text: "4", v: 4 }, { text: "10", v: 10 }] },
      { label: "Hogares que lo pagan", op: "×", good: 1, why: "No está en China y muchos hogares no pagan ningún servicio: 15% ya es mucho.", options: [{ text: "2%", v: 0.02 }, { text: "15%", v: 0.15 }, { text: "60%", v: 0.6 }] },
    ],
  },
];

export const EST_BY_ID: Record<string, EstDef> = Object.fromEntries(ESTIMACIONES.map((e) => [e.id, e]));
