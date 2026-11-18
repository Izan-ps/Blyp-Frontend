import { Link } from 'react-router-dom';
import Logo from './Logo';
import { useSesion } from '../lib/sesion';

export function CabeceraPublica() {
  const { sesion } = useSesion();
  return (
    <header className="pub-cabecera">
      <div className="pub-ancho pub-cabecera__fila">
        <Link to="/" className="pub-cabecera__marca" aria-label="Blyp, inicio"><Logo /></Link>
        <nav className="pub-cabecera__nav">
          {sesion ? (
            <Link to="/despensa" className="btn btn--primary btn--sm">Abrir mi despensa</Link>
          ) : (
            <>
              <Link to="/entrar" className="btn btn--ghost btn--sm">Entrar</Link>
              <Link to="/registro" className="btn btn--primary btn--sm">Crear cuenta</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export function PiePublico() {
  return (
    <footer className="pub-pie">
      <div className="pub-ancho pub-pie__fila">
        <div className="pub-pie__marca">
          <Logo size={22} />
          <p>La despensa que lleva la cuenta por ti.</p>
        </div>
        <nav className="pub-pie__enlaces" aria-label="Legal">
          <Link to="/privacidad">Privacidad</Link>
          <Link to="/terminos">Términos</Link>
          <Link to="/cookies">Cookies</Link>
          <Link to="/aviso-legal">Aviso legal</Link>
          <a href="mailto:hola@appblyp.com">hola@appblyp.com</a>
        </nav>
        <p className="pub-pie__copy">© {new Date().getFullYear()} Blyp</p>
      </div>
    </footer>
  );
}
