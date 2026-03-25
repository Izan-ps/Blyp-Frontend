import { useRef, useState, useEffect, useCallback } from 'react';
import { Eye, Clock, ShoppingCart, BarChart2, ChefHat } from 'lucide-react';
import './RoadmapCards.css';

/**
 * RoadmapCards — Funcionalidades de Blyp en tarjetas con scroll horizontal
 * Incluye indicador de progreso (puntos) para saber en qué tarjeta estás
 */

const FEATURES = [
  {
    id: 'visibilidad',
    icon: Eye,
    color: 'olive',
    tag: 'Inventario',
    title: 'Visibilidad total',
    desc: 'Consulta en tiempo real el inventario disponible y las cantidades exactas de cada producto en tu nevera y despensa.',
    details: ['Cantidades exactas por producto', 'Acceso desde cualquier dispositivo', 'Actualización automática'],
  },
  {
    id: 'caducidad',
    icon: Clock,
    color: 'terracotta',
    tag: 'Consumo',
    title: 'Consumo responsable',
    desc: 'Alertas de caducidad próximas y sugerencias de consumo inteligentes para eliminar el desperdicio.',
    details: ['Alertas de caducidad', 'Sugerencias de uso prioritario', 'Reduce el desperdicio un 80%'],
  },
  {
    id: 'compras',
    icon: ShoppingCart,
    color: 'olive',
    tag: 'Compras',
    title: 'Compras automatizadas',
    desc: 'Listas automáticas basadas en productos terminados, con opción de comparar precios para ahorrar al máximo.',
    details: ['Listas generadas automáticamente', 'Comparativa de precios', 'Pedidos programables'],
  },
  {
    id: 'analisis',
    icon: BarChart2,
    color: 'terracotta',
    tag: 'Análisis',
    title: 'Análisis de hábitos',
    desc: 'Feedback mensual y anual detallado sobre tus hábitos de consumo, productos más comprados y tendencias.',
    details: ['Informes mensuales y anuales', 'Productos más consumidos', 'Tendencias de gasto'],
  },
  {
    id: 'recetas',
    icon: ChefHat,
    color: 'olive',
    tag: 'IA',
    title: 'Recetas con IA',
    desc: 'Un asistente inteligente que crea recetas personalizadas basándose en los ingredientes que tienes disponibles.',
    details: ['Recetas con lo que tienes', 'Adaptadas a tus preferencias', 'Nuevas ideas cada día'],
  },
];

export default function RoadmapCards() {
  const scrollRef = useRef(null);
  const trackRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [dotCount, setDotCount] = useState(FEATURES.length);

  // Calcula cuántos puntos necesitamos según las cards visibles
  const calcDots = () => {
    const container = scrollRef.current;
    const track = trackRef.current;
    if (!container || !track) return;

    const firstCard = track.querySelector('.roadmap__card');
    if (!firstCard) return;

    const cardWidth = firstCard.offsetWidth;
    const gap = 16; // var(--space-4)
    const cardStep = cardWidth + gap;
    const maxScroll = container.scrollWidth - container.clientWidth;
    const count = Math.round(maxScroll / cardStep) + 1;

    setDotCount(Math.max(1, Math.min(count, FEATURES.length)));
  };

  // Detectar qué tarjeta está visible
  const handleScroll = () => {
    const container = scrollRef.current;
    const track = trackRef.current;
    if (!container || !track) return;

    const firstCard = track.querySelector('.roadmap__card');
    if (!firstCard) return;

    const cardWidth = firstCard.offsetWidth;
    const gap = 16;
    const cardStep = cardWidth + gap;
    const index = Math.round(container.scrollLeft / cardStep);
    setActiveIndex(Math.min(index, FEATURES.length - 1));
  };

  // Ir a una card al hacer clic en un punto
  const scrollToCard = (index) => {
    const container = scrollRef.current;
    const track = trackRef.current;
    if (!container || !track) return;

    const firstCard = track.querySelector('.roadmap__card');
    if (!firstCard) return;

    const cardWidth = firstCard.offsetWidth;
    const gap = 16;
    container.scrollTo({ left: (cardWidth + gap) * index, behavior: 'smooth' });
  };

  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;

    calcDots();
    container.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', calcDots);

    return () => {
      container.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', calcDots);
    };
  }, []);

  return (
    <section className="roadmap" aria-labelledby="roadmap-title">
      <div className="container roadmap__header-wrap">
        <div className="roadmap__header">
          <span className="roadmap__label">Funcionalidades</span>
          <h2 id="roadmap-title" className="roadmap__title">
            Todo lo que Blyp<br />hace por ti
          </h2>
          <p className="roadmap__subtitle">
            Desliza para descubrir cada funcionalidad
          </p>
        </div>
      </div>

      {/* Tarjetas con scroll horizontal */}
      <div
        className="roadmap__scroll"
        ref={scrollRef}
        role="region"
        aria-label="Funcionalidades de Blyp"
        tabIndex={0}
      >
        <div className="roadmap__track" ref={trackRef}>
          {FEATURES.map((feature, i) => (
            <article
              key={feature.id}
              className={`roadmap__card roadmap__card--${feature.color}`}
              aria-label={feature.title}
            >
              <div className="roadmap__card-tag">{feature.tag}</div>
              <div className="roadmap__card-icon" aria-hidden="true">
                <feature.icon size={36} strokeWidth={1.5} />
              </div>
              <h3 className="roadmap__card-title">{feature.title}</h3>
              <p className="roadmap__card-desc">{feature.desc}</p>
              <ul className="roadmap__card-details" aria-label={`Detalles de ${feature.title}`}>
                {feature.details.map((d, j) => (
                  <li key={j} className="roadmap__card-detail">
                    <span className="roadmap__card-check" aria-hidden="true">✓</span>
                    {d}
                  </li>
                ))}
              </ul>
              <div className="roadmap__card-number" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </div>
            </article>
          ))}
          <div className="roadmap__spacer" aria-hidden="true" />
        </div>
      </div>

      {/* Indicador de posición — puntos dinámicos */}
      <div className="roadmap__dots" role="tablist" aria-label="Navegación de funcionalidades">
        {Array.from({ length: dotCount }).map((_, i) => (
          <button
            key={i}
            className={`roadmap__dot ${activeIndex === i ? 'roadmap__dot--active' : ''}`}
            onClick={() => scrollToCard(i)}
            aria-label={`Ir a tarjeta ${i + 1}`}
            aria-selected={activeIndex === i}
            role="tab"
          />
        ))}
      </div>

      <p className="roadmap__counter" aria-live="polite">
        {activeIndex + 1} / {dotCount}
      </p>
    </section>
  );
}