import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import './CTASection.css';

export default function CTASection() {
  const { t } = useTranslation();

  return (
    <section className="cta-section" aria-labelledby="cta-title">
      <div className="cta-section__bg" aria-hidden="true" />

      <div className="container cta-section__inner">
        <div className="cta-section__content">
          <span className="cta-section__eyebrow">{t('cta.eyebrow')}</span>

          <h2 id="cta-title" className="cta-section__title">
            {t('cta.title_line1')}<br />
            <em>{t('cta.title_em')}</em> {t('cta.title_line2')}
          </h2>

          <p className="cta-section__desc">
            {t('cta.desc')}
          </p>

          <div className="cta-section__actions">
            <Link to="/register" className="btn-primary cta-section__btn-main">
              {t('cta.createAccount')}
            </Link>
            <Link to="/login" className="cta-section__login-link">
              {t('cta.hasAccount')} <span>{t('cta.loginLink')}</span>
            </Link>
          </div>
        </div>

        {/* Elemento decorativo */}
        <div className="cta-section__deco" aria-hidden="true">
          <div className="cta-section__deco-ring cta-section__deco-ring--1" />
          <div className="cta-section__deco-ring cta-section__deco-ring--2" />
          <div className="cta-section__deco-icon" aria-hidden="true">
            <img src="/broccoli.svg" alt="" className="cta-section__fridge-svg" />
          </div>
        </div>
      </div>
    </section>
  );
}
