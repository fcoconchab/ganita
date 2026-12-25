/** La puerta a Tu cuenta, en Hoy y en Aprender → Herramientas: se ve como el campo donde se escribe. */
export const CuentaEntry = ({ onTap }: { onTap: () => void }) => (
  <button className="tc-entry" onClick={onTap}>
    <span><b>Tu cuenta</b><small>Escribe una real y mira la ruta más corta</small></span>
    <span className="tc-field num" aria-hidden="true">37 <em>×</em> 89<i /></span>
  </button>
);
