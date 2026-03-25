import { Link } from 'react-router-dom';
import './HeroSection.css';

/**
 * HeroSection — Primera sección visible de la página de inicio
 * Muestra el logo grande, tagline y botones de acción principales
 */
export default function HeroSection() {
  return (
    <section className="hero" aria-label="Bienvenida a Blyp">
      <div className="hero__bg-texture" aria-hidden="true" />

      <div className="container hero__inner">
        <div className="hero__content">
          {/* Nombre marca + logo */}
          <div className="hero__brand">
            <h1 className="hero__brand-title">Blyp</h1>
          </div>

          {/* Tagline */}
          <div className="hero__text">
          <h1 className="hero__title">
            Tu nevera, bajo control.<br />
            <em>Sin esfuerzo.</em>
          </h1>
          <p className="hero__subtitle">
            Blyp transforma la gestión de tu alimentación: inventario automático, cero desperdicio y recetas con lo que tienes en casa.
          </p>
        </div>

        {/* CTAs */}
        <div className="hero__ctas">
          <Link to="/register" className="btn-primary hero__cta-main">
            Empieza gratis
          </Link>
          <Link to="/login" className="btn-secondary">
            Iniciar sesión
          </Link>
        </div>
      </div> {/* .hero__content */}

        {/* Scroll hint */}
        <div className="hero__scroll-hint" aria-hidden="true">
          <span>Descubre Blyp</span>
          <div className="hero__scroll-arrow" />
        </div>
      </div>
    </section>
  );
}
