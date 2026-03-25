import { Link } from 'react-router-dom';
import './CTASection.css';

/**
 * CTASection — Sección final que invita al usuario a registrarse o iniciar sesión
 * para acceder a MiNevera (la app principal)
 */
export default function CTASection() {
  return (
    <section className="cta-section" aria-labelledby="cta-title">
      <div className="cta-section__bg" aria-hidden="true" />

      <div className="container cta-section__inner">
        <div className="cta-section__content">
          <span className="cta-section__eyebrow">Tu nevera te espera</span>

          <h2 id="cta-title" className="cta-section__title">
            Empieza a gestionar<br />
            <em>MiNevera</em> hoy
          </h2>

          <p className="cta-section__desc">
            Regístrate gratis o inicia sesión para acceder a todas las funcionalidades de Blyp: inventario, recetas, compras automatizadas y mucho más.
          </p>

          <div className="cta-section__actions">
            <Link to="/register" className="btn-primary cta-section__btn-main">
              Crear cuenta gratis
            </Link>
            <Link to="/login" className="cta-section__login-link">
              ¿Ya tienes cuenta? <span>Inicia sesión</span>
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