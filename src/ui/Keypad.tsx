import { type ReactNode, useEffect, useState } from "react";
import { haptic } from "./haptics";
import { IconCheck, IconDelete } from "./icons";
import { sfx } from "./sound";

interface Props {
  onDigit: (d: string) => void;
  onDelete: () => void;
  onSkip?: () => void;
  /** tecla de coma en la esquina izquierda (entonces "No sé" va sobre el teclado) */
  comma?: boolean;
  disabled?: boolean;
  /** texto de la tecla de saltar ("No sé", "Se me fue") */
  skipLabel?: string;
  /**
   * Tecla Listo (respuestas con margen, Mundo real): el teclado pasa a 4 columnas, con Listo alto a la derecha
   * y una tecla 000 para los pesos.
   */
  onEnter?: () => void;
  /** Listo se enciende cuando hay algo que responder */
  ready?: boolean;
}

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];

/** Una tecla: se hunde al tocarla (el :active de iOS no es confiable con preventDefault). */
function Key({ label, className = "key", onPress, children, disabled }: { label: string; className?: string; onPress: () => void; children: ReactNode; disabled?: boolean }) {
  const [down, setDown] = useState(false);
  return (
    <button
      className={`${className}${down ? " pressed" : ""}`}
      aria-label={label}
      onPointerDown={(e) => {
        e.preventDefault();
        if (disabled) return;
        setDown(true);
        sfx.tap();
        haptic("tap");
        onPress();
      }}
      onPointerUp={() => setDown(false)}
      onPointerLeave={() => setDown(false)}
      onPointerCancel={() => setDown(false)}
    >
      {children}
    </button>
  );
}

/** Teclado numérico propio. También acepta el teclado físico (para practicar en el computador). */
export function Keypad({ onDigit, onDelete, onSkip, comma, disabled, skipLabel = "No sé", onEnter, ready }: Props) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (disabled) return;
      if (/^[0-9]$/.test(e.key)) onDigit(e.key);
      else if (comma && (e.key === "," || e.key === ".")) onDigit(",");
      else if (e.key === "Backspace") onDelete();
      else if (e.key === "?" && onSkip) onSkip();
      else if (e.key === "Enter" && onEnter) onEnter();
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onDigit, onDelete, onSkip, comma, disabled, onEnter]);

  if (onEnter) {
    return (
      <div className="keypad wide" aria-label="Teclado numérico">
        {KEYS.slice(0, 3).map((k) => <Key key={k} label={k} onPress={() => onDigit(k)} disabled={disabled}>{k}</Key>)}
        <Key label="Borrar" className="key fn" onPress={onDelete} disabled={disabled}><IconDelete /></Key>
        {KEYS.slice(3, 6).map((k) => <Key key={k} label={k} onPress={() => onDigit(k)} disabled={disabled}>{k}</Key>)}
        <Key label="Listo" className={`key enter${ready ? " ready" : ""}`} onPress={onEnter} disabled={disabled}><IconCheck />Listo</Key>
        {KEYS.slice(6, 9).map((k) => <Key key={k} label={k} onPress={() => onDigit(k)} disabled={disabled}>{k}</Key>)}
        {comma ? <Key label="Coma" onPress={() => onDigit(",")} disabled={disabled}>,</Key> : <span />}
        <Key label="0" onPress={() => onDigit("0")} disabled={disabled}>0</Key>
        <Key label="Tres ceros" className="key zeros" onPress={() => { onDigit("0"); onDigit("0"); onDigit("0"); }} disabled={disabled}>000</Key>
      </div>
    );
  }

  return (
    <div className="keypad" aria-label="Teclado numérico">
      {KEYS.map((k) => <Key key={k} label={k} onPress={() => onDigit(k)} disabled={disabled}>{k}</Key>)}
      {comma
        ? <Key label="Coma" onPress={() => onDigit(",")} disabled={disabled}>,</Key>
        : onSkip ? <Key label={skipLabel} className="key fn" onPress={onSkip} disabled={disabled}>{skipLabel}</Key> : <span />}
      <Key label="0" onPress={() => onDigit("0")} disabled={disabled}>0</Key>
      <Key label="Borrar" className="key fn" onPress={onDelete} disabled={disabled}><IconDelete /></Key>
    </div>
  );
}
