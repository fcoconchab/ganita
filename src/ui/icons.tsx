const P = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

export const IconToday = () => (
  <svg viewBox="0 0 24 24" width="24" height="24" {...P}><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></svg>
);
export const IconGrid = () => (
  <svg viewBox="0 0 24 24" width="24" height="24" {...P}><rect x="4" y="4" width="6.5" height="6.5" rx="1.6" /><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6" /><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6" /><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6" /></svg>
);
export const IconPath = () => (
  <svg viewBox="0 0 24 24" width="24" height="24" {...P}><path d="M5 19c0-4 3-5 7-5s7-1 7-5" /><circle cx="5" cy="19" r="1.6" /><circle cx="19" cy="9" r="1.6" /><path d="M19 5V3" /></svg>
);
export const IconClose = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" {...P}><path d="M6 6l12 12M18 6L6 18" /></svg>
);
export const IconDelete = () => (
  <svg viewBox="0 0 24 24" width="24" height="24" {...P}><path d="M9 5h10a1.5 1.5 0 0 1 1.5 1.5v11A1.5 1.5 0 0 1 19 19H9l-6-7z" /><path d="M12 9.5l5 5M17 9.5l-5 5" /></svg>
);
export const IconLock = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" {...P}><rect x="5" y="10.5" width="14" height="10" rx="2" /><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" /></svg>
);
export const IconChevron = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" {...P}><path d="M9 6l6 6-6 6" /></svg>
);
export const IconBack = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" {...P}><path d="M15 5l-7 7 7 7" /></svg>
);
export const IconSettings = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" {...P}>
    <path d="M4 7h9M17 7h3M4 17h3M11 17h9" /><circle cx="15" cy="7" r="2.2" /><circle cx="9" cy="17" r="2.2" />
  </svg>
);
export const IconUp = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" {...P}><path d="M12 15V4M7.5 8.5 12 4l4.5 4.5" /><path d="M5 14v4.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V14" /></svg>
);
export const IconDown = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" {...P}><path d="M12 4v11M7.5 10.5 12 15l4.5-4.5" /><path d="M5 14v4.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V14" /></svg>
);
/** Shows: un destello (foco de escenario). */
export const IconSpark = () => (
  <svg viewBox="0 0 24 24" width="24" height="24" {...P}><path d="M12 3.5l1.9 5.1 5.1 1.9-5.1 1.9L12 17.5l-1.9-5.1L5 10.5l5.1-1.9z" /><path d="M18.5 16.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z" /></svg>
);

export const IconCheck = () => (
  <svg viewBox="0 0 24 24" width="24" height="24" {...P}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
);
/** Mundo real: una moneda con el signo $. */
export const IconCoin = () => (
  <svg viewBox="0 0 24 24" width="24" height="24" {...P}><circle cx="12" cy="12" r="8.5" /><path d="M14.6 9.2c-.5-.9-1.5-1.4-2.6-1.4-1.5 0-2.6.8-2.6 2s1.1 1.7 2.6 2.1c1.6.4 2.7 1 2.7 2.2s-1.2 2.1-2.7 2.1c-1.2 0-2.3-.5-2.8-1.5M12 6.3v1.5M12 16.2v1.5" /></svg>
);
/** Actualizar (flecha en círculo). */
export const IconRefresh = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" {...P}><path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3" /><path d="M19.5 4.5v4h-4" /></svg>
);
/** De oído: ondas que salen de un punto. */
export const IconEar = () => (
  <svg viewBox="0 0 24 24" width="24" height="24" {...P}><circle cx="7" cy="12" r="1.8" fill="currentColor" stroke="none" /><path d="M11 8.2a5.4 5.4 0 0 1 0 7.6" /><path d="M14.2 5.4a9.4 9.4 0 0 1 0 13.2" /><path d="M17.4 2.8a13.2 13.2 0 0 1 0 18.4" /></svg>
);
/** Bajo presión: cronómetro con la aguja corriendo. */
export const IconPressure = () => (
  <svg viewBox="0 0 24 24" width="24" height="24" {...P}><circle cx="12" cy="13.5" r="7.5" /><path d="M12 13.5l3.6-3" /><path d="M10 3h4M12 3v3" /><path d="M19 6.5l1.4-1.4" /></svg>
);
/** Conversación: dos globos de diálogo. */
export const IconTalk = () => (
  <svg viewBox="0 0 24 24" width="24" height="24" {...P}><path d="M4 5.5h10a1.5 1.5 0 0 1 1.5 1.5v5A1.5 1.5 0 0 1 14 13.5H8.5L5.5 16v-2.5H4A1.5 1.5 0 0 1 2.5 12V7A1.5 1.5 0 0 1 4 5.5z" /><path d="M18 9.5h2A1.5 1.5 0 0 1 21.5 11v4.5A1.5 1.5 0 0 1 20 17h-1v2.5L16 17h-4a1.5 1.5 0 0 1-1.5-1.5" /></svg>
);
/** Guarda y calcula: una cifra escondida detrás de puntos. */
export const IconHold = () => (
  <svg viewBox="0 0 24 24" width="24" height="24" {...P}><rect x="3" y="6.5" width="18" height="11" rx="3.5" /><g fill="currentColor" stroke="none"><circle cx="8" cy="12" r="1.35" /><circle cx="12" cy="12" r="1.35" /><circle cx="16" cy="12" r="1.35" /></g></svg>
);
/** Elige la ruta: un camino que se abre en dos. */
export const IconRoute = () => (
  <svg viewBox="0 0 24 24" width="24" height="24" {...P}><path d="M12 20.5v-6c0-3.5-5.5-3-5.5-7.5V4M12 14.5c0-3.5 5.5-3 5.5-7.5V4" /><path d="M4 6.3L6.5 3.8 9 6.3M15 6.3l2.5-2.5L20 6.3" /></svg>
);
/** Mini caso: un maletín. */
export const IconCase = () => (
  <svg viewBox="0 0 24 24" width="24" height="24" {...P}><rect x="3.5" y="7.5" width="17" height="12" rx="2.2" /><path d="M9 7.5V6a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 6v1.5M3.5 12.5h17M12 11.5v2" /></svg>
);
/** Lo que ya sabes: fichas, una ya marcada. */
export const IconMeasure = () => (
  <svg viewBox="0 0 24 24" width="24" height="24" {...P}><rect x="3.5" y="3.5" width="7" height="7" rx="1.8" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.8" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.8" /><path d="M13.8 7.2l2.4 2.4 4.4-5" /></svg>
);
/** La boleta: un papel con borde dentado y sus líneas. */
export const IconBill = () => (
  <svg viewBox="0 0 24 24" width="24" height="24" {...P}><path d="M6 3.5h12v17l-2-1.6-2 1.6-2-1.6-2 1.6-2-1.6-2 1.6z" /><path d="M9 8h6M9 11.5h6M12.5 15H15" /></svg>
);
