import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Package, ShoppingBasket, ArrowLeftRight, Wallet, ChefHat, CircleUser, LogOut } from 'lucide-react';
import { useSesion } from '../lib/sesion';
import Logo, { Monograma } from './Logo';

const PRINCIPALES = [
  { to: '/despensa',    texto: 'Despensa',    corto: 'Despensa',  Icono: Package },
  { to: '/compra',      texto: 'Compra',      corto: 'Compra',    Icono: ShoppingBasket },
  { to: '/movimientos', texto: 'Movimientos', corto: 'Historial', Icono: ArrowLeftRight },
];
const PRO = [
  { to: '/gastos',  texto: 'Gastos',  corto: 'Gastos',  Icono: Wallet,  pro: true },
  { to: '/recetas', texto: 'Recetas', corto: 'Recetas', Icono: ChefHat, pro: true },
];

function Enlace({ s, esPro }) {
  return (
    <NavLink to={s.to} className="lateral__enlace" title={s.texto}>
      <s.Icono aria-hidden="true" />
      <span className="lateral__texto">{s.texto}</span>
      <span className="lateral__corto">{s.corto}</span>
      {s.pro && !esPro && <span className="marca-pro">Pro</span>}
    </NavLink>
  );
}

/**
 * Estructura de la app privada:
 * escritorio → barra lateral completa · tablet → barra lateral compacta · móvil → barra superior + pestañas.
 */
/** ¿Hay conexión? Para avisar en el súper cuando la cobertura falla. */
function useEnLinea() {
  const [enLinea, setEnLinea] = useState(() => navigator.onLine);
  useEffect(() => {
    const si = () => setEnLinea(true);
    const no = () => setEnLinea(false);
    window.addEventListener('online', si);
    window.addEventListener('offline', no);
    return () => { window.removeEventListener('online', si); window.removeEventListener('offline', no); };
  }, []);
  return enLinea;
}

export default function Marco() {
  const { sesion, salir } = useSesion();
  const { pathname } = useLocation();
  const enLinea = useEnLinea();

  // Al cambiar de pantalla, el foco va a su título: el lector de pantalla anuncia dónde estás
  const primera = useRef(true);
  useEffect(() => {
    if (primera.current) { primera.current = false; return; }
    const h1 = document.querySelector('main h1');
    if (h1) { h1.setAttribute('tabindex', '-1'); h1.focus({ preventScroll: true }); }
  }, [pathname]);
  const esPro = !!sesion?.isPro;
  const inicial = (sesion?.nombre ?? '?').charAt(0).toUpperCase();

  return (
    <div className="marco">
      <a href="#contenido" className="saltar">Saltar al contenido</a>
      {!enLinea && (
        <div className="sin-conexion" role="status">Sin conexión. Lo que marques en la lista se guarda en este móvil.</div>
      )}
      <aside className="lateral" aria-label="Navegación principal">
        <Link to="/despensa" className="lateral__marca" aria-label="Blyp">
          <span className="lateral__logo"><Logo /></span>
          <span className="lateral__mono"><Monograma size={30} /></span>
        </Link>
        <nav className="lateral__nav">
          {PRINCIPALES.map((s) => <Enlace key={s.to} s={s} esPro={esPro} />)}
          <span className="lateral__separador" aria-hidden="true" />
          {PRO.map((s) => <Enlace key={s.to} s={s} esPro={esPro} />)}
        </nav>

        {!esPro && (
          <Link to="/pro" className="lateral__pro">
            <strong>Blyp Pro</strong>
            <span>Gastos, recetas y más tickets al mes.</span>
          </Link>
        )}

        <div className="lateral__pie">
          <NavLink to="/cuenta" className="lateral__usuario" title="Cuenta">
            <span className="avatar" aria-hidden="true">{inicial}</span>
            <span className="lateral__nombre">
              <strong>{sesion?.nombre}{esPro && <span className="marca-pro marca-pro--activa">Pro</span>}</strong>
              <small>{sesion?.email}</small>
            </span>
          </NavLink>
          <button type="button" className="icon-btn lateral__salir" onClick={salir} aria-label="Cerrar sesión" title="Cerrar sesión">
            <LogOut />
          </button>
        </div>
      </aside>

      <header className="barra-movil">
        <Link to="/despensa" aria-label="Blyp"><Logo size={24} /></Link>
        <div className="barra-movil__acciones">
          {!esPro && <Link to="/pro" className="btn btn--secondary btn--sm">Pasar a Pro</Link>}
          <NavLink to="/cuenta" className="barra-movil__cuenta" aria-label="Cuenta">
            {pathname === '/cuenta' ? <CircleUser /> : <span className="avatar" aria-hidden="true">{inicial}</span>}
          </NavLink>
        </div>
      </header>

      <main className="contenido" id="contenido" key={pathname}>
        <Outlet />
      </main>

      <nav className="pestanas" aria-label="Navegación principal">
        {[...PRINCIPALES, ...PRO].map((s) => (
          <NavLink key={s.to} to={s.to} className="pestanas__enlace">
            <s.Icono aria-hidden="true" />
            <span>{s.corto}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}

/** Cabecera estándar de cada sección. */
export function Cabecera({ titulo, descripcion, acciones }) {
  return (
    <header className="cabecera">
      <div className="cabecera__textos">
        <h1 className="cabecera__titulo">{titulo}</h1>
        {descripcion && <p className="cabecera__descripcion">{descripcion}</p>}
      </div>
      {acciones && <div className="cabecera__acciones">{acciones}</div>}
    </header>
  );
}
