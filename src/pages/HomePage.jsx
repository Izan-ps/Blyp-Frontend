import { useEffect } from 'react';
import Navbar from '../components/Navbar';
import HeroSection from '../components/HeroSection';
import FeaturesSection from '../components/FeaturesSection';
import RoadmapCards from '../components/RoadmapCards';
import CTASection from '../components/CTASection';
import Footer from '../components/Footer';

/**
 * HomePage — Página de inicio pública (usuario no autenticado)
 *
 * Estructura:
 *  1. Navbar       → barra de navegación fija
 *  2. HeroSection  → primera impresión: logo, tagline, CTAs
 *  3. FeaturesSection → qué es Blyp y cómo funciona
 *  4. RoadmapCards → 5 funcionalidades en tarjetas con scroll horizontal
 *  5. CTASection   → invitación final a registrarse o iniciar sesión
 *  6. Footer       → pie de página
 */
export default function HomePage() {
  // SEO: actualizar título y meta descripción dinámicamente
  useEffect(() => {
    document.title = 'Blyp — Gestión inteligente de tu alimentación';

    const meta = document.querySelector('meta[name="description"]');
    if (meta) {
      meta.setAttribute(
        'content',
        'Blyp automatiza la gestión de tu inventario alimentario: recetas con IA, listas de compra automáticas y análisis de hábitos. Empieza gratis.'
      );
    }
  }, []);

  return (
    <>
      {/* Navbar: sin autenticación */}
      <Navbar isAuthenticated={false} />

      <main id="main-content">
        {/* 1. Hero */}
        <HeroSection />

        {/* 2. Qué es Blyp */}
        <FeaturesSection />

        {/* 3. Funcionalidades */}
        <RoadmapCards />

        {/* 4. Próximamente en app móvil */}
        <section className="mobile-soon">
          <div className="container mobile-soon__inner">
            <div className="mobile-soon__badges">
              <span className="mobile-soon__badge">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="2" width="14" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>
                Android
              </span>
              <span className="mobile-soon__badge">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="2" width="14" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>
                iOS
              </span>
            </div>
            <p className="mobile-soon__text">Próximamente disponible en app móvil</p>
          </div>
        </section>

        {/* 5. CTA final */}
        <CTASection />
      </main>

      {/* Footer */}
      <Footer />
    </>
  );
}
