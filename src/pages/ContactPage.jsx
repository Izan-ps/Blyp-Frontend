import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import './ContactPage.css';

export default function ContactPage() {
  const { t } = useTranslation();
  const { token } = useAuth();
  const homeLink = token ? '/dashboard' : '/';

  useEffect(() => {
    document.title = t('contact.page_title');
  }, [t]);

  const ASUNTOS = [
    t('contact.subject1'),
    t('contact.subject2'),
    t('contact.subject3'),
    t('contact.subject4'),
    t('contact.subject5'),
    t('contact.subject6'),
  ];

  const [nombre,  setNombre]  = useState('');
  const [email,   setEmail]   = useState('');
  const [asunto,  setAsunto]  = useState('');
  const [mensaje, setMensaje] = useState('');
  const [errors,  setErrors]  = useState({});
  const [sent,    setSent]    = useState(false);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  const API = import.meta.env.VITE_API_URL ?? '';

  function clearError(field) {
    setErrors(v => ({ ...v, [field]: undefined }));
  }

  function validate() {
    const errs = {};
    if (!nombre.trim())  errs.nombre  = t('contact.err_name');
    if (!email.trim())   errs.email   = t('contact.err_email_required');
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.email = t('contact.err_email_invalid');
    if (!asunto)         errs.asunto  = t('contact.err_subject');
    if (!mensaje.trim()) errs.mensaje = t('contact.err_message_required');
    else if (mensaje.trim().length < 20) errs.mensaje = t('contact.err_message_min');
    return errs;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    setLoading(true);
    setApiError('');
    try {
      const res = await fetch(`${API}/api/contacto`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre, email, asunto, mensaje }),
      });
      if (!res.ok) throw new Error();
      setSent(true);
    } catch {
      setApiError(t('contact.err_send'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Navbar />
      <main>

        {/* Hero */}
        <section className="contacto-hero">
          <div className="container">
            <span className="contacto-hero__eyebrow">{t('contact.eyebrow')}</span>
            <h1 className="contacto-hero__title">{t('contact.title')}</h1>
            <p className="contacto-hero__sub">
              {t('contact.sub')}
            </p>
          </div>
        </section>

        {/* Cuerpo */}
        <div className="contacto-body">
          <div className="container">
            <div className="contacto-layout">

              {/* Info lateral */}
              <aside className="contacto-info">
                <div className="contacto-info__card">
                  <h2 className="contacto-info__title">{t('contact.other_channels')}</h2>
                  <ul className="contacto-info__list">
                    <li className="contacto-info__item">
                      <span className="contacto-info__label">{t('contact.label_general')}</span>
                      <span className="contacto-info__value">general@appblyp.com</span>
                    </li>
                    <li className="contacto-info__item">
                      <span className="contacto-info__label">{t('contact.label_privacy')}</span>
                      <span className="contacto-info__value">privacidad@appblyp.com</span>
                    </li>
                    <li className="contacto-info__item">
                      <span className="contacto-info__label">{t('contact.label_hours')}</span>
                      <span className="contacto-info__value">{t('contact.hours_value')}</span>
                    </li>
                  </ul>
                </div>

                <div className="contacto-info__card contacto-info__card--note">
                  <p>
                    {t('contact.note_p1')}<strong>{t('contact.note_strong1')}</strong>{t('contact.note_p2')}<strong>{t('contact.note_strong2')}</strong>{t('contact.note_p3')}
                  </p>
                </div>
              </aside>

              {/* Formulario */}
              <div className="contacto-form-wrap">
                {sent ? (
                  <div className="contacto-success" role="alert">
                    <span className="contacto-success__icon" aria-hidden="true">✓</span>
                    <h2 className="contacto-success__title">{t('contact.success_title')}</h2>
                    <p className="contacto-success__desc">
                      {t('contact.success_desc_before')}<strong>{nombre}</strong>{t('contact.success_desc_mid')}<strong>{email}</strong>{t('contact.success_desc_after')}
                    </p>
                    <button
                      className="contacto-success__btn"
                      onClick={() => { setSent(false); setNombre(''); setEmail(''); setAsunto(''); setMensaje(''); }}
                    >
                      {t('contact.send_another')}
                    </button>
                  </div>
                ) : (
                  <form className="contacto-form" onSubmit={handleSubmit} noValidate>

                    <div className="contacto-row">
                      <div className="contacto-field">
                        <label className="contacto-label" htmlFor="c-nombre">{t('contact.label_name')}</label>
                        <input
                          id="c-nombre"
                          type="text"
                          className={`contacto-input${errors.nombre ? ' contacto-input--error' : ''}`}
                          placeholder={t('contact.placeholder_name')}
                          value={nombre}
                          onChange={e => { setNombre(e.target.value); clearError('nombre'); }}
                        />
                        {errors.nombre && <span className="contacto-error">{errors.nombre}</span>}
                      </div>

                      <div className="contacto-field">
                        <label className="contacto-label" htmlFor="c-email">{t('contact.label_email')}</label>
                        <input
                          id="c-email"
                          type="email"
                          className={`contacto-input${errors.email ? ' contacto-input--error' : ''}`}
                          placeholder="email@ejemplo.com"
                          value={email}
                          onChange={e => { setEmail(e.target.value); clearError('email'); }}
                        />
                        {errors.email && <span className="contacto-error">{errors.email}</span>}
                      </div>
                    </div>

                    <div className="contacto-field">
                      <label className="contacto-label" htmlFor="c-asunto">{t('contact.label_subject')}</label>
                      <select
                        id="c-asunto"
                        className={`contacto-input contacto-select${errors.asunto ? ' contacto-input--error' : ''}`}
                        value={asunto}
                        onChange={e => { setAsunto(e.target.value); clearError('asunto'); }}
                      >
                        <option value="">{t('contact.subject_default')}</option>
                        {ASUNTOS.map(a => (
                          <option key={a} value={a}>{a}</option>
                        ))}
                      </select>
                      {errors.asunto && <span className="contacto-error">{errors.asunto}</span>}
                    </div>

                    <div className="contacto-field">
                      <label className="contacto-label" htmlFor="c-mensaje">{t('contact.label_message')}</label>
                      <textarea
                        id="c-mensaje"
                        className={`contacto-input contacto-textarea${errors.mensaje ? ' contacto-input--error' : ''}`}
                        placeholder={t('contact.placeholder_message')}
                        rows={5}
                        value={mensaje}
                        onChange={e => { setMensaje(e.target.value); clearError('mensaje'); }}
                      />
                      {errors.mensaje && <span className="contacto-error">{errors.mensaje}</span>}
                    </div>

                    {apiError && <p className="contacto-error contacto-error--api">{apiError}</p>}

                    <button type="submit" className="contacto-submit" disabled={loading}>
                      {loading ? t('contact.sending') : t('contact.submit')}
                    </button>

                  </form>
                )}
              </div>

            </div>
          </div>
        </div>

      </main>
      <div className="legal__back-wrap">
        <Link to={homeLink} className="legal__back-link">← Volver al inicio</Link>
      </div>
      <Footer />
    </>
  );
}
