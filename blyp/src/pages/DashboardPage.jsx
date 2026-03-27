import { Link } from 'react-router-dom';
import { UserCircle, Refrigerator, ClipboardList, Wallet, ChefHat, Lock, MessageSquare } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './DashboardPage.css';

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

  // Mensajes de ejemplo — se sustituirán por llamadas al servidor
  const mensajes = [
    { id: 1,  texto: 'El yogur caduca mañana.',                    tipo: 'aviso' },
    { id: 2,  texto: 'Añadiste 3 productos nuevos.',                tipo: 'info'  },
    { id: 3,  texto: 'Tu lista de la compra está lista.',           tipo: 'ok'    },
    { id: 4,  texto: 'La leche caduca en 2 días.',                  tipo: 'aviso' },
    { id: 5,  texto: 'Sincronización completada correctamente.',     tipo: 'ok'    },
    { id: 6,  texto: 'Tienes 5 productos sin categoría.',           tipo: 'info'  },
    { id: 7,  texto: 'Los huevos caducan el domingo.',              tipo: 'aviso' },
    { id: 8,  texto: 'Receta sugerida: tortilla de patatas.',       tipo: 'info'  },
    { id: 9,  texto: 'Se eliminaron 2 productos caducados.',        tipo: 'ok'    },
    { id: 10, texto: 'Actualiza tu lista antes de ir al súper.',    tipo: 'info'  },
    { id: 11, texto: 'El queso fresco caduca hoy.',                 tipo: 'aviso' },
    { id: 12, texto: 'Blyp ha analizado tu nevera con éxito.',      tipo: 'ok'    },
  ];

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

        {/* Mensajes */}
        <section className="mobile__messages-section">
          <div className="aside__section-header">
            <MessageSquare className="aside__section-icon" strokeWidth={1.5} />
            <span>Mensajes</span>
          </div>
          <ul className="mobile__messages">
            {mensajes.map((m) => (
              <li key={m.id} className={`aside__msg aside__msg--${m.tipo}`}>
                {m.texto}
              </li>
            ))}
          </ul>
        </section>

        {/* Tarjetas */}
        <main className="mobile__cards">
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
                      <Link to={to} className="dash-card__link btn-primary">Abrir</Link>
                    )}
                  </div>
                  {locked && (
                    <div className="dash-card__overlay">
                      <Lock className="dash-card__lock" strokeWidth={1.5} />
                      <p className="dash-card__overlay-msg">
                        Hazte <strong>Pro</strong> para desbloquear {title}
                      </p>
                      <Link to="/pro" className="btn-primary dash-card__upgrade">Ver planes</Link>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </main>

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
        </div>

        {/* ── Aside: mensajes ── */}
        <aside className="dashboard__aside">
          <div className={`aside__brand ${isPro ? 'aside__brand--pro' : ''}`}>Blyp</div>

          <div className="aside__section">
            <div className="aside__section-header">
              <MessageSquare className="aside__section-icon" strokeWidth={1.5} />
              <span>Mensajes</span>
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
  );
}
