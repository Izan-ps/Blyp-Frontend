import { useState } from 'react';
import { Link } from 'react-router-dom';
import { UserCircle, Refrigerator, ClipboardList, Wallet, ChefHat, Lock, MessageSquare, ChevronRight, Settings } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './DashboardPage.css';

const HOY = new Date('2026-03-28T00:00:00');
function diasDesdeHoy(fechaStr) {
  return Math.floor((HOY - new Date(fechaStr + 'T00:00:00')) / 86400000);
}

const CARDS = [
  {
    id: 'nevera',
    title: 'Mi Nevera',
    icon: Refrigerator,
    description: 'Controla lo que tienes, evita el desperdicio.',
    to: '/nevera',
    pro: false,
  },
  {
    id: 'listas',
    title: 'Mis Listas',
    icon: ClipboardList,
    description: 'Organiza tus listas de la compra.',
    to: '/listas',
    pro: false,
  },
  {
    id: 'gastos',
    title: 'Mis Gastos',
    icon: Wallet,
    description: 'Analiza cuánto gastas y en qué.',
    to: '/gastos',
    pro: true,
  },
  {
    id: 'recetas',
    title: 'Recetas',
    icon: ChefHat,
    description: 'Recetas personalizadas con lo que tienes.',
    to: '/recetas',
    pro: true,
  },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const isPro = user?.isPro ?? false;
  const name = user?.name ?? 'Usuario';

  const [filtro, setFiltro] = useState('recientes');

  // Mensajes de ejemplo — se sustituirán por llamadas al servidor
  const todosMensajes = [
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

  const mensajes = filtro === 'recientes'
    ? todosMensajes.filter(m => diasDesdeHoy(m.fecha) <= 7)
    : todosMensajes;

  return (
    <div className="dashboard">

      {/* ── Layout mobile/tablet (< 1024px) ── */}
      <div className="dashboard__mobile">

        {/* Logo */}
        <div className="mobile__logo-wrap">
          <img
            src={isPro ? '/Blyp-Pro-Icon.svg' : '/Blyp-Normal-Icon.svg'}
            alt="Blyp"
            className="mobile__logo"
          />
        </div>

        {/* Saludo + Configuración */}
        <div className="mobile__topbar">
          <span className="mobile__greeting">Hola, <strong>{name}</strong></span>
          <Link to="/configuracion" className="mobile__config-link">Configuración</Link>
        </div>

          {/* Área scrolleable — reparte espacio sobrante igual arriba y abajo */}
        <div className="mobile__scroll-area">
        <nav className="mobile__navlist">
          {/* Mensajes */}
          <Link to="/mensajes" className="mobile__nav-card mobile__nav-card--terracotta">
            <div className="mobile__nav-card__icon">
              <MessageSquare size={22} strokeWidth={1.5} />
            </div>
            <div className="mobile__nav-card__info">
              <span className="mobile__nav-card__title">Mensajes</span>
              <span className="mobile__nav-card__sub">{mensajes.length} mensajes recientes</span>
            </div>
            {mensajes.filter(m => m.tipo === 'aviso').length > 0 && (
              <span className="mobile__nav-card__badge">
                {mensajes.filter(m => m.tipo === 'aviso').length}
              </span>
            )}
            <ChevronRight size={16} strokeWidth={1.5} className="mobile__nav-card__chevron" />
          </Link>

          {/* Secciones principales */}
          {CARDS.map(({ id, title, icon: Icon, description, to, pro }) => {
            const locked = pro && !isPro;
            if (locked) {
              return (
                <div key={id} className="mobile__nav-card mobile__nav-card--locked">
                  <div className="mobile__nav-card__icon">
                    <Icon size={22} strokeWidth={1.5} />
                  </div>
                  <div className="mobile__nav-card__info">
                    <span className="mobile__nav-card__title">{title}</span>
                    <span className="mobile__nav-card__sub">{description}</span>
                  </div>
                  <Lock size={16} strokeWidth={1.5} className="mobile__nav-card__lock-icon" />
                </div>
              );
            }
            return (
              <Link key={id} to={to} className="mobile__nav-card">
                <div className="mobile__nav-card__icon">
                  <Icon size={22} strokeWidth={1.5} />
                </div>
                <div className="mobile__nav-card__info">
                  <span className="mobile__nav-card__title">{title}</span>
                  <span className="mobile__nav-card__sub">{description}</span>
                </div>
                <ChevronRight size={16} strokeWidth={1.5} className="mobile__nav-card__chevron" />
              </Link>
            );
          })}
        </nav>
        </div>{/* fin mobile__scroll-area */}

      </div>

      {/* ── Layout desktop (≥ 1024px) ── */}
      <div className="dashboard__body">

        <div className="dashboard__left">
          {/* Saludo */}
          <header className="dashboard__header">
            <div className="dashboard__user">
              <UserCircle className="dashboard__avatar" strokeWidth={1.5} />
              <div className="dashboard__greeting">
                <span className="dashboard__hello">Hola,</span>
                <span className="dashboard__name">{name}</span>
              </div>
            </div>
            <Link to="/cuenta" className="dashboard__config-link">
              <Settings size={14} strokeWidth={1.5} />
              Configuración
            </Link>
          </header>

          {/* Tarjetas */}
          <main className="dashboard__main">
            <div className="dashboard__grid">
              {CARDS.map(({ id, title, icon: Icon, description, to, pro }) => {
                const locked = pro && !isPro;

                return (
                  <div key={id} className={`dash-card ${locked ? 'dash-card--locked' : ''}`}>

                    <div className="dash-card__body">
                      <div className="dash-card__icon-wrap">
                        <Icon className="dash-card__icon" strokeWidth={1.5} />
                      </div>
                      <h2 className="dash-card__title">{title}</h2>
                      <p className="dash-card__desc">{description}</p>
                      {!locked && (
                        <Link to={to} className="dash-card__link btn-primary">
                          Abrir
                        </Link>
                      )}
                    </div>

                    {locked && (
                      <div className="dash-card__overlay">
                        <Lock className="dash-card__lock" strokeWidth={1.5} />
                        <p className="dash-card__overlay-msg">
                          Hazte <strong>Pro</strong> para desbloquear {title}
                        </p>
                        <Link to="/pro" className="btn-primary dash-card__upgrade">
                          Ver planes
                        </Link>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </main>

          {/* ── Footer ── */}
          <footer className="dashboard__footer">
            <span className="dashboard__footer-brand">Blyp</span>
            <nav className="dashboard__footer-links" aria-label="Enlaces legales">
              <Link to="/privacidad">Política de privacidad</Link>
              <Link to="/terminos">Términos de uso</Link>
              <Link to="/cookies">Cookies</Link>
              <Link to="/contacto">Contacto</Link>
            </nav>
            <span className="dashboard__footer-copy">© {new Date().getFullYear()} Blyp · Todos los derechos reservados</span>
          </footer>
        </div>

        {/* ── Aside: mensajes ── */}
        <aside className="dashboard__aside">
          <div className={`aside__brand ${isPro ? 'aside__brand--pro' : ''}`}>Blyp</div>

          <div className="aside__section">
            <div className="aside__section-header">
              <MessageSquare className="aside__section-icon" strokeWidth={1.5} />
              <span>Mensajes</span>
            </div>

            <div className="aside__filter">
              <button
                className={`aside__filter-btn${filtro === 'recientes' ? ' aside__filter-btn--active' : ''}`}
                onClick={() => setFiltro('recientes')}
              >
                7 días
              </button>
              <button
                className={`aside__filter-btn${filtro === 'historico' ? ' aside__filter-btn--active' : ''}`}
                onClick={() => setFiltro('historico')}
              >
                Histórico
              </button>
            </div>

            <ul className="aside__messages">
              {mensajes.map((m) => (
                <li key={m.id} className={`aside__msg aside__msg--${m.tipo}`}>
                  {m.texto}
                </li>
              ))}
            </ul>
          </div>
        </aside>

      </div>{/* fin dashboard__body */}

    </div>
  );
}
