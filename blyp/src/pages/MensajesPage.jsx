import { useState, useEffect } from 'react';
import { NavLink, useNavigate, Link } from 'react-router-dom';
import {
  MessageSquare, AlertTriangle, CheckCircle, Info,
  Menu, X, Home, Refrigerator, ClipboardList, Wallet, ChefHat, UserCircle, Lock,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AppNav from '../components/AppNav';
import Footer from '../components/Footer';
import './MensajesPage.css';

const MOBILE_NAV = [
  { to: '/dashboard', icon: Home,          label: 'Inicio'   },
  { to: '/nevera',    icon: Refrigerator,  label: 'Nevera'   },
  { to: '/listas',    icon: ClipboardList, label: 'Listas'   },
  { to: '/gastos',    icon: Wallet,        label: 'Gastos',  pro: true },
  { to: '/recetas',   icon: ChefHat,       label: 'Recetas', pro: true },
  { to: '/cuenta',    icon: UserCircle,    label: 'Cuenta'   },
];

const TIPO_META = {
  aviso: { icon: AlertTriangle, label: 'Aviso'        },
  ok:    { icon: CheckCircle,   label: 'Completado'   },
  info:  { icon: Info,          label: 'Información'  },
};

// ── Datos de ejemplo — se sustituirán por llamadas al servidor ──
const MENSAJES_INICIALES = [
  { id: 1,  texto: 'Tienes 3 productos con poco stock.',          tipo: 'aviso', fecha: '2026-03-28' },
  { id: 2,  texto: 'Añadiste 3 productos nuevos.',                tipo: 'info',  fecha: '2026-03-28' },
  { id: 3,  texto: 'Tu lista de la compra está lista.',           tipo: 'ok',    fecha: '2026-03-27' },
  { id: 4,  texto: 'Hay 2 productos sin categoría en tu nevera.', tipo: 'aviso', fecha: '2026-03-27' },
  { id: 5,  texto: 'Sincronización completada correctamente.',    tipo: 'ok',    fecha: '2026-03-26' },
  { id: 6,  texto: 'Tienes 5 productos sin categoría.',           tipo: 'info',  fecha: '2026-03-25' },
  { id: 7,  texto: 'Nueva lista compartida contigo.',             tipo: 'aviso', fecha: '2026-03-24' },
  { id: 8,  texto: 'Receta sugerida: tortilla de patatas.',       tipo: 'info',  fecha: '2026-03-10' },
  { id: 9,  texto: 'Se vaciaron 2 productos de tu nevera.',       tipo: 'ok',    fecha: '2026-03-08' },
  { id: 10, texto: 'Actualiza tu lista antes de ir al súper.',    tipo: 'info',  fecha: '2026-03-05' },
  { id: 11, texto: 'Stock bajo: solo queda 1 ud de mantequilla.', tipo: 'aviso', fecha: '2026-02-20' },
  { id: 12, texto: 'Blyp ha analizado tu nevera con éxito.',      tipo: 'ok',    fecha: '2026-02-14' },
];

const HOY = new Date('2026-03-28T00:00:00');

function diasDesdeHoy(fechaStr) {
  const d = new Date(fechaStr + 'T00:00:00');
  return Math.floor((HOY - d) / 86400000);
}

function formatFecha(fechaStr) {
  const d = new Date(fechaStr + 'T00:00:00');
  return d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function MensajesPage() {
  const { user } = useAuth();
  const isPro = user?.isPro ?? false;

  const navigate = useNavigate();
  const [navOpen, setNavOpen] = useState(false);

  useEffect(() => {
    if (window.innerWidth >= 1024) navigate('/dashboard', { replace: true });
  }, [navigate]);
  const [filtroMovil, setFiltroMovil] = useState('recientes');

  const avisos     = MENSAJES_INICIALES.filter(m => m.tipo === 'aviso').length;
  const recientes = MENSAJES_INICIALES.filter(m => diasDesdeHoy(m.fecha) <= 7);
  const historico = MENSAJES_INICIALES;

  return (
    <div className="mensajes">

      {/* ── Header mobile ── */}
      <div className={`mensajes__mobile-header${navOpen ? ' mensajes__mobile-header--nav-open' : ''}`}>
        <Link to="/dashboard" className="mensajes__mobile-logo-link">
          <img
            src={isPro ? '/Blyp-Pro-Icon.svg' : '/Blyp-Normal-Icon.svg'}
            alt="Blyp"
            className="mensajes__mobile-logo"
          />
        </Link>

        <span className="mensajes__mobile-title">Mensajes</span>

        <nav className={`mensajes__mobile-nav ${navOpen ? 'mensajes__mobile-nav--open' : ''}`}>
          {MOBILE_NAV.map(({ to, icon: Icon, label, pro }) => {
            const locked = pro && !isPro;
            return (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `mobile-nav__link ${isActive ? 'mobile-nav__link--active' : ''} ${locked ? 'mobile-nav__link--locked' : ''}`
                }
                onClick={locked ? e => e.preventDefault() : () => setNavOpen(false)}
              >
                <Icon size={16} strokeWidth={1.5} />
                <span>{label}</span>
                {locked && <Lock size={10} className="mobile-nav__lock" />}
              </NavLink>
            );
          })}
        </nav>

        <button
          className="mensajes__mobile-hamburger"
          onClick={() => setNavOpen(v => !v)}
          aria-label={navOpen ? 'Cerrar navegación' : 'Abrir navegación'}
        >
          {navOpen ? <X size={20} strokeWidth={1.5} /> : <Menu size={20} strokeWidth={1.5} />}
        </button>
      </div>

      {/* ── Cuerpo ── */}
      <div className="mensajes__body">
        <AppNav isOpen={navOpen} onClose={() => setNavOpen(false)} />

        <div className="mensajes__content">

          {/* Header desktop */}
          <header className="mensajes__header">
            <div className="mensajes__header-title">
              <MessageSquare size={28} strokeWidth={1.5} className="mensajes__header-icon" />
              <h1>Mensajes</h1>
            </div>
            <div className="mensajes__header-stats">
              <span className="mensajes__stat">{MENSAJES_INICIALES.length} mensajes</span>
              {avisos > 0 && (
                <span className="mensajes__stat mensajes__stat--warn">
                  <AlertTriangle size={14} strokeWidth={2} />
                  {avisos} {avisos === 1 ? 'aviso' : 'avisos'}
                </span>
              )}
            </div>
          </header>

          {/* Filtro móvil */}
          <div className="mensajes__filter-bar">
            <button
              className={`mensajes__filter-btn${filtroMovil === 'recientes' ? ' mensajes__filter-btn--active' : ''}`}
              onClick={() => setFiltroMovil('recientes')}
            >
              Últimos 7 días
            </button>
            <button
              className={`mensajes__filter-btn${filtroMovil === 'historico' ? ' mensajes__filter-btn--active' : ''}`}
              onClick={() => setFiltroMovil('historico')}
            >
              Histórico
            </button>
          </div>

          {/* Lista de mensajes */}
          <div className="mensajes__main">
            <div className="mensajes__groups">
              {[
                { label: 'Últimos 7 días', items: recientes,  key: 'recientes' },
                { label: 'Histórico',      items: historico,  key: 'historico' },
              ].map(({ label, items, key }) => items.length > 0 && (
                <section key={label} className={`mensajes__group${filtroMovil !== key ? ' mensajes__group--hidden-mobile' : ''}`}>
                  <h2 className="mensajes__group-title">{label}</h2>
                  <ul className="mensajes__list">
                    {items.map(msg => {
                      const meta = TIPO_META[msg.tipo];
                      const Icon = meta.icon;
                      return (
                        <li key={msg.id} className={`mensaje-item mensaje-item--${msg.tipo}`}>
                          <div className="mensaje-item__icon-wrap">
                            <Icon size={18} strokeWidth={1.5} />
                          </div>
                          <div className="mensaje-item__body">
                            <p className="mensaje-item__texto">{msg.texto}</p>
                            <span className="mensaje-item__meta">
                              <span className="mensaje-item__tipo">{meta.label}</span>
                              · {formatFecha(msg.fecha)}
                            </span>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              ))}
            </div>
          </div>

          <Footer />
        </div>
      </div>
    </div>
  );
}
