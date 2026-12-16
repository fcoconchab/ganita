// Todas las lecciones, en el orden en que se sugieren.
import { compLesson } from "./comp";
import { cubicaLesson } from "./cubica";
import { complementLesson } from "./complement";
import { bloquesLesson } from "./bloques";
import { distLesson } from "./dist";
import { divLesson } from "./div";
import { dsqLesson } from "./dsq";
import { fracLesson } from "./frac";
import { magLesson } from "./mag";
import { nikLesson } from "./nik";
import { pctLesson } from "./pct";
import { quintaLesson } from "./quinta";
import { soltarLesson } from "./soltar";
import { sq5Lesson } from "./sq5";
import type { Lesson } from "./types";
import { variationLesson } from "./variation";
import { x11Lesson } from "./x11";
import { x5Lesson } from "./x5";
import { x9Lesson } from "./x9";

export const LESSONS: Lesson[] = [
  x11Lesson, x5Lesson, x9Lesson, sq5Lesson,
  compLesson, complementLesson, distLesson, soltarLesson,
  divLesson, fracLesson, pctLesson, variationLesson, bloquesLesson, magLesson,
  cubicaLesson, quintaLesson,
  nikLesson, dsqLesson,
];
