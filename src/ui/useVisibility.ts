import { useEffect, useRef } from "react";

/** Avisa al cambiar de app o bloquear el teléfono (`onHide`) y al volver (`onShow`). */
export function useVisibility(onHide: () => void, onShow?: () => void) {
  const cb = useRef({ onHide, onShow });
  cb.current = { onHide, onShow };
  useEffect(() => {
    const on = () => (document.visibilityState === "hidden" ? cb.current.onHide() : cb.current.onShow?.());
    document.addEventListener("visibilitychange", on);
    return () => document.removeEventListener("visibilitychange", on);
  }, []);
}
