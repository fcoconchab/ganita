// Todas las lecciones, en el orden en que se sugieren.
import { compLesson } from "./comp";
import { complementLesson } from "./complement";
import { distLesson } from "./dist";
import { sq5Lesson } from "./sq5";
import type { Lesson } from "./types";
import { x11Lesson } from "./x11";
import { x5Lesson } from "./x5";
import { x9Lesson } from "./x9";

export const LESSONS: Lesson[] = [x11Lesson, x5Lesson, x9Lesson, sq5Lesson, compLesson, complementLesson, distLesson];
