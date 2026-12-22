import { iconFont } from "./text";

/** Ícono cuadrado de una lección: el texto se ajusta para no salirse de la caja (14×7). */
export function LessonIcon({ icon, size = 52 }: { icon: string; size?: number }) {
  return <span className="lesson-icon" style={{ width: size, height: size, fontSize: iconFont(icon, size * 0.8, size * 0.42) }} aria-hidden="true">{icon}</span>;
}
