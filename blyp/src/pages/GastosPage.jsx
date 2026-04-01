import { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  Wallet, Home, Refrigerator, ClipboardList,
  ChefHat, UserCircle, Lock, Menu, X,
  TrendingUp, TrendingDown,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AppNav from '../components/AppNav';
import Footer from '../components/Footer';
import './GastosPage.css';

const MOBILE_NAV = [
  { to: '/dashboard', icon: Home,          label: 'Inicio'              },
  { to: '/nevera',    icon: Refrigerator,  label: 'Nevera'              },
  { to: '/listas',    icon: ClipboardList, label: 'Listas'              },
  { to: '/gastos',    icon: Wallet,        label: 'Gastos',  pro: true  },
  { to: '/recetas',   icon: ChefHat,       label: 'Recetas', pro: true  },
  { to: '/cuenta',    icon: UserCircle,    label: 'Cuenta'              },
];

// ── Mock data — sustituir por llamadas al servidor ─────────────────────────
// TODO: reemplazar con GET /api/gastos?periodo=mes|año
const MOCK_STATS = {
  mes: {
    total: 187.43,
    masCons: [
      { nombre: 'Leche entera',   cantidad: 8,  gasto: 12.40 },
      { nombre: 'Yogur natural',  cantidad: 12, gasto:  8.90 },
      { nombre: 'Pan de molde',   cantidad: 6,  gasto:  7.20 },
    ],
    menosCons: [
      { nombre: 'Salmón ahumado', cantidad: 1,  gasto:  5.60 },
      { nombre: 'Queso fresco',   cantidad: 1,  gasto:  2.30 },
      { nombre: 'Zumo naranja',   cantidad: 2,  gasto:  3.10 },
    ],
  },
  año: {
    total: 2134.78,
    masCons: [
      { nombre: 'Leche entera',   cantidad: 87, gasto: 134.85 },
      { nombre: 'Huevos',         cantidad: 72, gasto:  79.20 },
      { nombre: 'Pan de molde',   cantidad: 58, gasto:  69.60 },
    ],
    menosCons: [
      { nombre: 'Salmón ahumado', cantidad: 3,  gasto:  16.80 },
      { nombre: 'Mantequilla',    cantidad: 4,  gasto:   9.60 },
      { nombre: 'Cerveza',        cantidad: 6,  gasto:  12.00 },
    ],
  },
};
// ──────────────────────────────────────────────────────────────────────────

function fmt(n) {
  return n.toLocaleString('es-ES', { style: 'currency', currency: 'EUR' });
}

export default function GastosPage() {
  const { user } = useAuth();
  const isPro = user?.isPro ?? false;

  const [navOpen,  setNavOpen]  = useState(false);
  const [periodo,  setPeriodo]  = useState('mes'); // 'mes' | 'año'


  const stats    = MOCK_STATS[periodo];
  const maxMas   = Math.max(...stats.masCons.map(p => p.cantidad));
  const maxMenos = Math.max(...stats.menosCons.map(p => p.cantidad));

  return (
    <div className="gastos">

      {/* ── Header mobile ── */}
      <div className={`gastos__mobile-header${navOpen ? ' gastos__mobile-header--nav-open' : ''}`}>
        <Link to="/dashboard" className="gastos__mobile-logo-link">
          <img
            src={isPro ? '/Blyp-Pro-Icon.svg' : '/Blyp-Normal-Icon.svg'}
            alt="Blyp"
            className="gastos__mobile-logo"
          />
        </Link>
        <span className="gastos__mobile-title">Mis Gastos</span>

        <nav className={`gastos__mobile-nav ${navOpen ? 'gastos__mobile-nav--open' : ''}`}>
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
          className="gastos__mobile-hamburger"
          onClick={() => setNavOpen(v => !v)}
          aria-label={navOpen ? 'Cerrar navegación' : 'Abrir navegación'}
        >
          {navOpen ? <X size={20} strokeWidth={1.5} /> : <Menu size={20} strokeWidth={1.5} />}
        </button>
      </div>

      {/* ── Cuerpo ── */}
      <div className="gastos__body">
        <AppNav isOpen={navOpen} onClose={() => setNavOpen(false)} />

        <div className="gastos__content">

          {/* ── Header desktop ── */}
          <header className="gastos__header">
            <div className="gastos__header-title">
              <Wallet size={28} strokeWidth={1.5} className="gastos__header-icon" />
              <h1>Mis Gastos</h1>
            </div>

            {/* Selector de periodo */}
            <div className="gastos__periodo">
              <button
                className={`gastos__periodo-btn${periodo === 'mes' ? ' gastos__periodo-btn--active' : ''}`}
                onClick={() => setPeriodo('mes')}
              >
                Este mes
              </button>
              <button
                className={`gastos__periodo-btn${periodo === 'año' ? ' gastos__periodo-btn--active' : ''}`}
                onClick={() => setPeriodo('año')}
              >
                Este año
              </button>
            </div>
          </header>

          {/* ── Área scrolleable ── */}
          <div className="gastos__scroll">
            <div className="gastos__inner">
            <div className="gastos__grid">

              {/* ── Tarjeta total ── */}
              <div className="gasto-card gasto-card--total">
                <div className="gasto-card__total-info">
                  <p className="gasto-card__total-label">
                    Gasto total {periodo === 'mes' ? 'este mes' : 'este año'}
                  </p>
                  <p className="gasto-card__total-sub">en alimentación</p>
                </div>
                <p className="gasto-card__total-amount">{fmt(stats.total)}</p>
              </div>

              {/* ── Más consumidos ── */}
              <div className="gasto-card">
                <div className="gasto-card__header">
                  <TrendingUp size={15} strokeWidth={1.5} className="gasto-card__icon gasto-card__icon--up" />
                  <span className="gasto-card__title">Más consumidos</span>
                </div>
                <ul className="gasto-card__list">
                  {stats.masCons.map((p, i) => (
                    <li key={p.nombre} className="gasto-bar">
                      <div className="gasto-bar__meta">
                        <span className="gasto-bar__rank">#{i + 1}</span>
                        <span className="gasto-bar__nombre">{p.nombre}</span>
                        <span className="gasto-bar__qty">{p.cantidad} uds · {fmt(p.gasto)}</span>
                      </div>
                      <div className="gasto-bar__track">
                        <div
                          className="gasto-bar__fill gasto-bar__fill--up"
                          style={{ width: `${(p.cantidad / maxMas) * 100}%` }}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              {/* ── Menos consumidos ── */}
              <div className="gasto-card">
                <div className="gasto-card__header">
                  <TrendingDown size={15} strokeWidth={1.5} className="gasto-card__icon gasto-card__icon--down" />
                  <span className="gasto-card__title">Menos consumidos</span>
                </div>
                <ul className="gasto-card__list">
                  {stats.menosCons.map((p, i) => (
                    <li key={p.nombre} className="gasto-bar">
                      <div className="gasto-bar__meta">
                        <span className="gasto-bar__rank">#{i + 1}</span>
                        <span className="gasto-bar__nombre">{p.nombre}</span>
                        <span className="gasto-bar__qty">{p.cantidad} uds · {fmt(p.gasto)}</span>
                      </div>
                      <div className="gasto-bar__track">
                        <div
                          className="gasto-bar__fill gasto-bar__fill--down"
                          style={{ width: `${(p.cantidad / maxMenos) * 100}%` }}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

            </div>

            {/* ── Resumen ── */}
            <div className="gastos__resumen">
              <p>
                {periodo === 'mes'
                  ? <>Lo que más ha pasado por tu nevera este mes ha sido <strong>{stats.masCons[0].nombre}</strong>, <strong>{stats.masCons[1].nombre}</strong> y <strong>{stats.masCons[2].nombre}</strong>. Por el lado contrario, <strong>{stats.menosCons[0].nombre}</strong>, <strong>{stats.menosCons[1].nombre}</strong> y <strong>{stats.menosCons[2].nombre}</strong> apenas han tenido protagonismo. En total has invertido <strong>{fmt(stats.total)}</strong> en alimentación durante el mes.</>
                  : <>A lo largo del año tu nevera ha girado principalmente en torno a <strong>{stats.masCons[0].nombre}</strong>, <strong>{stats.masCons[1].nombre}</strong> y <strong>{stats.masCons[2].nombre}</strong>. Los que menos han aparecido son <strong>{stats.menosCons[0].nombre}</strong>, <strong>{stats.menosCons[1].nombre}</strong> y <strong>{stats.menosCons[2].nombre}</strong>. Tu gasto anual en alimentación ha sido de <strong>{fmt(stats.total)}</strong>.</>
                }
              </p>
            </div>

            </div>{/* fin gastos__inner */}
            <Footer />
          </div>

        </div>
      </div>
    </div>
  );
}
