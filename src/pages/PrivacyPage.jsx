import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import './legal.css';

export default function PrivacyPage() {
  const { t } = useTranslation();

  useEffect(() => {
    document.title = t('privacy.page_title');
  }, [t]);

  return (
    <>
      <Navbar />
      <main>

        <section className="legal-hero">
          <div className="container">
            <span className="legal-hero__eyebrow">{t('privacy.eyebrow')}</span>
            <h1 className="legal-hero__title">{t('privacy.title')}</h1>
            <p className="legal-hero__updated">{t('privacy.updated')}</p>
          </div>
        </section>

        <div className="legal-content">
          <div className="container">
            <div className="legal-body">

              <div className="legal-highlight">
                {t('privacy.highlight')}
              </div>

              <section className="legal-section">
                <h2>{t('privacy.s1_title')}</h2>
                <p>
                  {t('privacy.s1_p1')}<strong>Blyp</strong>{t('privacy.s1_p2')}<strong>privacidad@appblyp.com</strong>.
                </p>
              </section>

              <section className="legal-section">
                <h2>{t('privacy.s2_title')}</h2>
                <p>{t('privacy.s2_intro')}</p>
                <ul>
                  <li><strong>{t('privacy.s2_d1_label')}</strong>{t('privacy.s2_d1')}</li>
                  <li><strong>{t('privacy.s2_d2_label')}</strong>{t('privacy.s2_d2')}</li>
                  <li><strong>{t('privacy.s2_d3_label')}</strong>{t('privacy.s2_d3')}</li>
                  <li><strong>{t('privacy.s2_d4_label')}</strong>{t('privacy.s2_d4')}</li>
                  <li><strong>{t('privacy.s2_d5_label')}</strong>{t('privacy.s2_d5')}</li>
                </ul>
              </section>

              <section className="legal-section">
                <h2>{t('privacy.s3_title')}</h2>
                <p>{t('privacy.s3_intro')}</p>
                <ul>
                  <li>{t('privacy.s3_i1')}</li>
                  <li>{t('privacy.s3_i2')}</li>
                  <li>{t('privacy.s3_i3')}</li>
                  <li>{t('privacy.s3_i4')}</li>
                  <li>{t('privacy.s3_i5')}</li>
                  <li>{t('privacy.s3_i6')}</li>
                </ul>
              </section>

              <section className="legal-section">
                <h2>{t('privacy.s4_title')}</h2>
                <p>
                  {t('privacy.s4_before')}<strong>{t('privacy.s4_contract')}</strong>{t('privacy.s4_mid')}<strong>{t('privacy.s4_legitimate')}</strong>{t('privacy.s4_after')}
                </p>
              </section>

              <section className="legal-section">
                <h2>{t('privacy.s5_title')}</h2>
                <p>
                  {t('privacy.s5_before')}<strong>{t('privacy.s5_days')}</strong>{t('privacy.s5_after')}
                </p>
              </section>

              <section className="legal-section">
                <h2>{t('privacy.s6_title')}</h2>
                <p>{t('privacy.s6_intro')}</p>
                <ul>
                  <li><strong>{t('privacy.s6_d1_label')}</strong>{t('privacy.s6_d1')}</li>
                  <li><strong>{t('privacy.s6_d2_label')}</strong>{t('privacy.s6_d2')}</li>
                  <li><strong>{t('privacy.s6_d3_label')}</strong>{t('privacy.s6_d3')}</li>
                  <li><strong>{t('privacy.s6_d4_label')}</strong>{t('privacy.s6_d4')}</li>
                  <li><strong>{t('privacy.s6_d5_label')}</strong>{t('privacy.s6_d5')}</li>
                </ul>
                <p>
                  {t('privacy.s6_contact1')}<strong>privacidad@appblyp.com</strong>{t('privacy.s6_contact2')}<strong>{t('privacy.s6_authority')}</strong>{t('privacy.s6_contact3')}
                </p>
              </section>

              <section className="legal-section">
                <h2>{t('privacy.s7_title')}</h2>
                <p>
                  {t('privacy.s7_before')}<strong>{t('privacy.s7_tls')}</strong>{t('privacy.s7_after')}
                </p>
              </section>

              <section className="legal-section">
                <h2>{t('privacy.s8_title')}</h2>
                <p>{t('privacy.s8_p')}</p>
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
