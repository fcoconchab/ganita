/** La persona que habla: inicial en un círculo, con anillos que laten mientras habla. */
export function Speaker({ name, talking, size = 56 }: { name: string; talking: boolean; size?: number }) {
  return (
    <span className={`talk-avatar${talking ? " on" : ""}`} style={{ width: size, height: size, fontSize: size * 0.42 }} aria-hidden="true">
      <i /><i />
      <b>{name.slice(0, 1).toUpperCase()}</b>
    </span>
  );
}
