import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import './legal.css';

export default function CookiesPage() {
  const { t } = useTranslation();

  useEffect(() => {
    document.title = t('cookies.page_title');
  }, [t]);

  return (
    <>
      <Navbar />
      <main>

        <section className="legal-hero">
          <div className="container">
            <span className="legal-hero__eyebrow">{t('cookies.eyebrow')}</span>
            <h1 className="legal-hero__title">{t('cookies.title')}</h1>
            <p className="legal-hero__updated">{t('cookies.updated')}</p>
          </div>
        </section>

        <div className="legal-content">
          <div className="container">
            <div className="legal-body">

              <div className="legal-highlight">
                {t('cookies.highlight')}
              </div>

              <section className="legal-section">
                <h2>{t('cookies.s1_title')}</h2>
                <p>{t('cookies.s1_p')}</p>
              </section>

              <section className="legal-section">
                <h2>{t('cookies.s2_title')}</h2>
                <p>{t('cookies.s2_p')}</p>

                <p><strong>{t('cookies.s2_essential')}</strong></p>
                <ul>
                  <li><strong>{t('cookies.s2_c1_label')}</strong>{t('cookies.s2_c1')}</li>
                  <li><strong>{t('cookies.s2_c2_label')}</strong>{t('cookies.s2_c2')}</li>
                </ul>

                <p><strong>{t('cookies.s2_functional')}</strong></p>
                <ul>
                  <li><strong>{t('cookies.s2_c3_label')}</strong>{t('cookies.s2_c3')}</li>
                </ul>

                <p>
                  {t('cookies.s2_no_ads_before')}<strong>{t('cookies.s2_no_ads_strong')}</strong>{t('cookies.s2_no_ads_after')}
                </p>
              </section>

              <section className="legal-section">
                <h2>{t('cookies.s3_title')}</h2>
                <p>{t('cookies.s3_p1')}</p>
                <p>{t('cookies.s3_p2')}</p>
                <ul>
                  <li><strong>Google Chrome:</strong> {t('cookies.s3_chrome').replace('Google Chrome: ', '')}</li>
                  <li><strong>Mozilla Firefox:</strong> {t('cookies.s3_firefox').replace('Mozilla Firefox: ', '')}</li>
                  <li><strong>Safari:</strong> {t('cookies.s3_safari').replace('Safari: ', '')}</li>
                  <li><strong>Microsoft Edge:</strong> {t('cookies.s3_edge').replace('Microsoft Edge: ', '')}</li>
                </ul>
              </section>

              <section className="legal-section">
                <h2>{t('cookies.s4_title')}</h2>
                <p>{t('cookies.s4_p1')}</p>
                <p>{t('cookies.s4_p2_before')}<strong>privacidad@appblyp.com</strong>.</p>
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
