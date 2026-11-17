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
export default function Marco() {
  const { sesion, salir } = useSesion();
  const { pathname } = useLocation();
  const esPro = !!sesion?.isPro;
  const inicial = (sesion?.nombre ?? '?').charAt(0).toUpperCase();

  return (
    <div className="marco">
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

      <main className="contenido" key={pathname}>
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
