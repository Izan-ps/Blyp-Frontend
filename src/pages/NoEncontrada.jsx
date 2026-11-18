import { Link } from 'react-router-dom';
import { MarcoAcceso } from '../components/Acceso';

export default function NoEncontrada() {
  return (
    <MarcoAcceso titulo="Esta página no existe" subtitulo="Puede que el enlace esté mal escrito o que la página se haya movido.">
      <Link to="/" className="btn btn--secondary btn--block" style={{ marginTop: 8 }}>Ir al inicio</Link>
    </MarcoAcceso>
  );
}
