import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserCircle, Refrigerator, ClipboardList, Wallet, ChefHat, Lock, MessageSquare, ChevronRight, Settings, Sparkles, X, Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import Footer from '../components/Footer';
import './DashboardPage.css';

const HOY = new Date();
function diasDesdeHoy(fechaStr) {
  return Math.floor((HOY - new Date(fechaStr + 'T00:00:00')) / 86400000);
}

export default function DashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t } = useTranslation();
  const isPro = user?.isPro ?? false;
  const name = user?.name ?? 'Usuario';

  const CARDS = [
    { id: 'nevera',  title: t('dashboard.card_nevera_title'),  icon: Refrigerator,  description: t('dashboard.card_nevera_desc'),  to: '/fridge',   pro: false },
    { id: 'listas',  title: t('dashboard.card_listas_title'),  icon: ClipboardList, description: t('dashboard.card_listas_desc'),  to: '/lists',    pro: false },
    { id: 'gastos',  title: t('dashboard.card_gastos_title'),  icon: Wallet,        description: t('dashboard.card_gastos_desc'),  to: '/expenses', pro: true  },
    { id: 'recetas', title: t('dashboard.card_recetas_title'), icon: ChefHat,       description: t('dashboard.card_recetas_desc'), to: '/recipes',  pro: true  },
  ];

  const [filtro, setFiltro] = useState('recientes');
  const [proOpen, setProOpen] = useState(false);

  const todosMensajes = [
    { id: 1,  texto: t('dashboard.msg1'),  tipo: 'warning', fecha: '2026-03-28' },
    { id: 2,  texto: t('dashboard.msg2'),  tipo: 'info',  fecha: '2026-03-28' },
    { id: 3,  texto: t('dashboard.msg3'),  tipo: 'ok',    fecha: '2026-03-27' },
    { id: 4,  texto: t('dashboard.msg4'),  tipo: 'warning', fecha: '2026-03-27' },
    { id: 5,  texto: t('dashboard.msg5'),  tipo: 'ok',    fecha: '2026-03-26' },
    { id: 6,  texto: t('dashboard.msg6'),  tipo: 'info',  fecha: '2026-03-25' },
    { id: 7,  texto: t('dashboard.msg7'),  tipo: 'warning', fecha: '2026-03-24' },
    { id: 8,  texto: t('dashboard.msg8'),  tipo: 'info',  fecha: '2026-03-10' },
    { id: 9,  texto: t('dashboard.msg9'),  tipo: 'ok',    fecha: '2026-03-08' },
    { id: 10, texto: t('dashboard.msg10'), tipo: 'info',  fecha: '2026-03-05' },
    { id: 11, texto: t('dashboard.msg11'), tipo: 'warning', fecha: '2026-02-20' },
    { id: 12, texto: t('dashboard.msg12'), tipo: 'ok',    fecha: '2026-02-14' },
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
          <span className="mobile__greeting">{t('dashboard.hello')} <strong>{name}</strong></span>
          <Link to="/account" className="mobile__config-link">{t('dashboard.settings')}</Link>
        </div>

        <div className="mobile__scroll-area">
          <nav className="mobile__navlist">
            {/* Mensajes */}
            <Link to="/messages" className="mobile__nav-card mobile__nav-card--terracotta">
              <div className="mobile__nav-card__icon">
                <MessageSquare size={22} strokeWidth={1.5} />
              </div>
              <div className="mobile__nav-card__info">
                <span className="mobile__nav-card__title">{t('dashboard.messages')}</span>
                <span className="mobile__nav-card__sub">{t('dashboard.recentMessages_other', { count: mensajes.length })}</span>
              </div>
              {mensajes.filter(m => m.tipo === 'warning').length > 0 && (
                <span className="mobile__nav-card__badge">
                  {mensajes.filter(m => m.tipo === 'warning').length}
                </span>
              )}
              <ChevronRight size={16} strokeWidth={1.5} className="mobile__nav-card__chevron" />
            </Link>

            {/* Upsell Pro */}
            {!isPro && (
              <button className="mobile__nav-card mobile__pro-upsell" onClick={() => setProOpen(true)}>
                <div className="mobile__nav-card__icon mobile__pro-upsell__icon">
                  <Sparkles size={22} strokeWidth={1.5} />
                </div>
                <div className="mobile__nav-card__info">
                  <span className="mobile__nav-card__title">{t('dashboard.proUpsell_title')}</span>
                  <span className="mobile__nav-card__sub">{t('dashboard.proUpsell_sub')}</span>
                </div>
                <ChevronRight size={16} strokeWidth={1.5} className="mobile__nav-card__chevron" />
              </button>
            )}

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
        </div>

        <Footer />

      </div>

      {/* ── Layout desktop (≥ 1024px) ── */}
      <div className="dashboard__body">

        <div className="dashboard__left">
          {/* Saludo */}
          <header className="dashboard__header">
            <div className="dashboard__user">
              <UserCircle className="dashboard__avatar" strokeWidth={1.5} />
              <div className="dashboard__greeting">
                <span className="dashboard__hello">{t('dashboard.hello')}</span>
                <span className="dashboard__name">{name}</span>
              </div>
            </div>
            <Link to="/account" className="dashboard__config-link">
              <Settings size={14} strokeWidth={1.5} />
              {t('dashboard.settings')}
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
                          {t('dashboard.open')}
                        </Link>
                      )}
                    </div>

                    {locked && (
                      <div className="dash-card__overlay">
                        <Lock className="dash-card__lock" strokeWidth={1.5} />
                        <p className="dash-card__overlay-msg">
                          {t('dashboard.upgradeTo')} <strong>{title}</strong>
                        </p>
                        <Link to="/pro" className="btn-primary dash-card__upgrade">
                          {t('dashboard.seePlans')}
                        </Link>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </main>

          {/* Footer */}
          <footer className="dashboard__footer">
            <span className="dashboard__footer-brand">Blyp</span>
            <nav className="dashboard__footer-links" aria-label="Enlaces legales">
              <Link to="/privacy">{t('dashboard.footer_privacy')}</Link>
              <Link to="/terms">{t('dashboard.footer_terms')}</Link>
              <Link to="/cookies">{t('dashboard.footer_cookies')}</Link>
              <Link to="/contact">{t('dashboard.footer_contact')}</Link>
            </nav>
            <span className="dashboard__footer-copy">© {new Date().getFullYear()} Blyp · {t('dashboard.footer_rights')}</span>
          </footer>
        </div>

        {/* Aside: mensajes */}
        <aside className="dashboard__aside">
          <div className={`aside__brand ${isPro ? 'aside__brand--pro' : ''}`}>Blyp</div>

          {!isPro && (
            <button className="aside__pro-tab" onClick={() => setProOpen(true)}>
              <Sparkles size={14} strokeWidth={1.5} className="aside__pro-tab__icon" />
              <span>{t('dashboard.proUpsell_title')}</span>
              <ChevronRight size={14} strokeWidth={1.5} />
            </button>
          )}

          <div className="aside__section">
            <div className="aside__section-header">
              <MessageSquare className="aside__section-icon" strokeWidth={1.5} />
              <span>{t('dashboard.messages')}</span>
            </div>

            <div className="aside__filter">
              <button
                className={`aside__filter-btn${filtro === 'recientes' ? ' aside__filter-btn--active' : ''}`}
                onClick={() => setFiltro('recientes')}
              >
                {t('dashboard.days7')}
              </button>
              <button
                className={`aside__filter-btn${filtro === 'historico' ? ' aside__filter-btn--active' : ''}`}
                onClick={() => setFiltro('historico')}
              >
                {t('dashboard.historic')}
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

      </div>

      {/* Modal Pro */}
      {proOpen && !isPro && (
        <div className="pro-modal" role="dialog" aria-modal="true" aria-labelledby="pro-modal-title">
          <div className="pro-modal__overlay" onClick={() => setProOpen(false)} />
          <div className="pro-modal__panel">
            <button className="pro-modal__close" onClick={() => setProOpen(false)} aria-label="Cerrar">
              <X size={20} strokeWidth={1.5} />
            </button>

            <div className="pro-modal__header">
              <Sparkles size={22} strokeWidth={1.5} className="pro-modal__sparkle" />
              <h2 id="pro-modal-title" className="pro-modal__title">
                Blyp <span className="pro-modal__title-pro">Pro</span>
              </h2>
              <p className="pro-modal__subtitle">
                {t('dashboard.modal_subtitle')}
              </p>
            </div>

            <ul className="pro-modal__features">
              {[
                t('dashboard.modal_feat1'),
                t('dashboard.modal_feat2'),
                t('dashboard.modal_feat3'),
                t('dashboard.modal_feat4'),
              ].map((label, i) => (
                <li key={i} className="pro-modal__feature">
                  <span className="pro-modal__check" aria-hidden="true">
                    <Check size={13} strokeWidth={2.5} />
                  </span>
                  {label}
                </li>
              ))}
            </ul>

            <button className="pro-modal__cta" onClick={() => { setProOpen(false); navigate('/upgrade'); }}>
              {t('dashboard.modal_cta')}
            </button>

            <p className="pro-modal__note">
              {t('dashboard.modal_note_before')}<strong>{t('dashboard.modal_note_plan')}</strong>{t('dashboard.modal_note_after')}
            </p>
          </div>
        </div>
      )}

    </div>
  );
}
