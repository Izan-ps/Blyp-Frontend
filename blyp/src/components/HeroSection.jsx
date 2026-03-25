import { Link } from 'react-router-dom';
import './HeroSection.css';

export default function HeroSection() {
  return (
    <section className="hero" aria-label="Bienvenida a Blyp">
      <div className="hero__bg-texture" aria-hidden="true" />

      <div className="container hero__inner">

        {/* ── Columna izquierda: texto ── */}
        <div className="hero__content">
          <div className="hero__brand">
            <h1 className="hero__brand-title">Blyp</h1>
          </div>

          <div className="hero__text">
            <p className="hero__title">
              Tu nevera, bajo control.<br />
              <em>Sin esfuerzo.</em>
            </p>
            <p className="hero__subtitle">
              Blyp transforma la gestión de tu alimentación: inventario automático, cero desperdicio y recetas con lo que tienes en casa.
            </p>
          </div>

          <div className="hero__ctas">
            <Link to="/register" className="btn-primary">
              Empieza gratis
            </Link>
            <Link to="/login" className="btn-secondary">
              Iniciar sesión
            </Link>
          </div>
        </div>

        {/* ── Columna derecha: imagen ── */}
        <div className="hero__image-wrap">
          <img
            src="/nevera-hero.png"
            alt="Nevera organizada con Blyp"
            className="hero__image"
          />
        </div>

      </div>

      {/* Scroll hint */}
      <div className="hero__scroll-hint" aria-hidden="true">
        <span>Descubre Blyp</span>
        <div className="hero__scroll-arrow" />
      </div>
    </section>
  );
}