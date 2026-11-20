/** Foto de perfil o, si no hay, la inicial del nombre. */
export function Avatar({ nombre, foto, className = '' }) {
  if (foto) return <img className={`avatar avatar--foto ${className}`} src={foto} alt="" />;
  return <span className={`avatar ${className}`} aria-hidden="true">{(nombre ?? '?').charAt(0).toUpperCase()}</span>;
}
