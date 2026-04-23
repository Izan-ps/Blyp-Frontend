import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import './HeroSection.css';

export default function HeroSection() {
  const { t } = useTranslation();

  return (
    <section className="hero" aria-label="Bienvenida a Blyp">
      <div className="hero__bg-texture" aria-hidden="true" />

      <div className="container hero__inner">

        {/* Columna izquierda: texto */}
        <div className="hero__content">
          <div className="hero__brand">
            <h1 className="hero__brand-title">Blyp</h1>
          </div>

          <div className="hero__text">
            <p className="hero__title">
              {t('hero.title')}<br />
              <em>{t('hero.em')}</em>
            </p>
            <p className="hero__subtitle">
              {t('hero.desc')}
            </p>
          </div>

          <div className="hero__ctas">
            <Link to="/register" className="btn-primary">
              {t('hero.startFree')}
            </Link>
            <Link to="/login" className="btn-secondary">
              {t('hero.login')}
            </Link>
          </div>
        </div>

        {/* Columna derecha: imagen */}
        <div className="hero__image-wrap">
          <img
            src="/nevera-hero.png"
            alt={t('hero.imgAlt')}
            className="hero__image"
            fetchpriority="high"
            width="600"
            height="500"
          />
        </div>

      </div>

      {/* Scroll hint */}
      <div className="hero__scroll-hint" aria-hidden="true">
        <span>{t('hero.scroll')}</span>
        <div className="hero__scroll-arrow" />
      </div>
    </section>
  );
}
