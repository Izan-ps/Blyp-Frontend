export default function Vacio({ titulo, children, accion }) {
  return (
    <div className="vacio">
      <p className="vacio__titulo">{titulo}</p>
      {children && <p className="vacio__texto">{children}</p>}
      {accion && <div className="vacio__accion">{accion}</div>}
    </div>
  );
}
