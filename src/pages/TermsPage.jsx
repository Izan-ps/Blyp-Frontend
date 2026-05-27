import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import './legal.css';

export default function TermsPage() {
  const { t } = useTranslation();

  useEffect(() => {
    document.title = t('terms.page_title');
  }, [t]);

  return (
    <>
      <Navbar />
      <main>

        <section className="legal-hero">
          <div className="container">
            <span className="legal-hero__eyebrow">{t('terms.eyebrow')}</span>
            <h1 className="legal-hero__title">{t('terms.title')}</h1>
            <p className="legal-hero__updated">{t('terms.updated')}</p>
          </div>
        </section>

        <div className="legal-content">
          <div className="container">
            <div className="legal-body">

              <div className="legal-highlight">
                {t('terms.highlight')}
              </div>

              <section className="legal-section">
                <h2>{t('terms.s1_title')}</h2>
                <p>{t('terms.s1_p')}</p>
              </section>

              <section className="legal-section">
                <h2>{t('terms.s2_title')}</h2>
                <p>{t('terms.s2_p')}</p>
                <ul>
                  <li>{t('terms.s2_i1')}</li>
                  <li>{t('terms.s2_i2')}</li>
                  <li>{t('terms.s2_i3')}</li>
                </ul>
                <p>{t('terms.s2_p2')}</p>
              </section>

              <section className="legal-section">
                <h2>{t('terms.s3_title')}</h2>
                <p>{t('terms.s3_p')}</p>
                <ul>
                  <li>
                    <strong>{t('terms.s3_i1_label')}</strong>{t('terms.s3_i1_before')}<strong>{t('terms.s3_i1_tickets')}</strong>{t('terms.s3_i1_after')}
                  </li>
                  <li>
                    <strong>{t('terms.s3_i2_label')}</strong>{t('terms.s3_i2_before')}<strong>{t('terms.s3_i2_tickets')}</strong>{t('terms.s3_i2_after')}
                  </li>
                </ul>
                <p>{t('terms.s3_p2')}</p>
              </section>

              <section className="legal-section">
                <h2>{t('terms.s4_title')}</h2>
                <p>{t('terms.s4_p')}</p>
                <ul>
                  <li>{t('terms.s4_i1')}</li>
                  <li>{t('terms.s4_i2')}</li>
                  <li>{t('terms.s4_i3')}</li>
                  <li>{t('terms.s4_i4')}</li>
                  <li>{t('terms.s4_i5')}</li>
                </ul>
              </section>

              <section className="legal-section">
                <h2>{t('terms.s5_title')}</h2>
                <p>{t('terms.s5_p1')}</p>
                <p>
                  {t('terms.s5_p2_before')}<Link to="/privacy">{t('terms.s5_p2_link')}</Link>{t('terms.s5_p2_after')}
                </p>
              </section>

              <section className="legal-section">
                <h2>{t('terms.s6_title')}</h2>
                <p>{t('terms.s6_p1')}</p>
                <p>{t('terms.s6_p2')}</p>
              </section>

              <section className="legal-section">
                <h2>{t('terms.s7_title')}</h2>
                <p>
                  {t('terms.s7_before')}<strong>{t('terms.s7_days')}</strong>{t('terms.s7_after')}
                </p>
              </section>

              <section className="legal-section">
                <h2>{t('terms.s8_title')}</h2>
                <p>{t('terms.s8_p')}</p>
              </section>

            </div>
          </div>
        </div>

      </main>
      <div className="legal__back-wrap">
        <Link to="/" className="legal__back-link">← Volver al inicio</Link>
      </div>
      <Footer />
    </>
  );
}
