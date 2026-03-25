import { useRef, useState, useEffect } from 'react';
import './RoadmapCards.css';

/**
 * RoadmapCards — Funcionalidades de Blyp en tarjetas con scroll horizontal
 * Incluye indicador de progreso (puntos) para saber en qué tarjeta estás
 */

const FEATURES = [
  {
    id: 'visibilidad',
    icon: '👁️',
    color: 'olive',
    tag: 'Inventario',
    title: 'Visibilidad total',
    desc: 'Consulta en tiempo real el inventario y las cantidades exactas de cada producto en tu nevera y despensa.',
    details: ['Cantidades exactas por producto', 'Acceso desde cualquier dispositivo', 'Actualización automática'],
  },
  {
    id: 'caducidad',
    icon: '⏰',
    color: 'terracotta',
    tag: 'Consumo',
    title: 'Consumo responsable',
    desc: 'Alertas de caducidad próximas y sugerencias de consumo inteligentes para eliminar el desperdicio.',
    details: ['Alertas de caducidad', 'Sugerencias de uso prioritario', 'Reduce el desperdicio un 80%'],
  },
  {
    id: 'compras',
    icon: '🛒',
    color: 'olive',
    tag: 'Compras',
    title: 'Compras automatizadas',
    desc: 'Listas automáticas basadas en productos terminados, con opción de comparar precios para ahorrar al máximo.',
    details: ['Listas generadas automáticamente', 'Comparativa de precios', 'Pedidos programables'],
  },
  {
    id: 'analisis',
    icon: '📊',
    color: 'terracotta',
    tag: 'Análisis',
    title: 'Análisis de hábitos',
    desc: 'Feedback mensual y anual detallado sobre tus hábitos de consumo, productos más comprados y tendencias.',
    details: ['Informes mensuales y anuales', 'Productos más consumidos', 'Tendencias de gasto'],
  },
  {
    id: 'recetas',
    icon: '🍳',
    color: 'olive',
    tag: 'IA',
    title: 'Recetas con IA',
    desc: 'Un asistente inteligente que crea recetas personalizadas basándose en los ingredientes que tienes disponibles.',
    details: ['Recetas con lo que tienes', 'Adaptadas a tus preferencias', 'Nuevas ideas cada día'],
  },
];

export default function RoadmapCards() {
  const scrollRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);

  // Detectar qué tarjeta está centrada en el scroll
  const handleScroll = () => {
    const container = scrollRef.current;
    if (!container) return;
    const cardWidth = container.scrollWidth / FEATURES.length;
    const index = Math.round(container.scrollLeft / cardWidth);
    setActiveIndex(Math.min(index, FEATURES.length - 1));
  };

  // Ir a una tarjeta al hacer clic en un punto
  const scrollToCard = (index) => {
    const container = scrollRef.current;
    if (!container) return;
    const cardWidth = container.scrollWidth / FEATURES.length;
    container.scrollTo({ left: cardWidth * index, behavior: 'smooth' });
  };

  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;
    container.addEventListener('scroll', handleScroll, { passive: true });
    return () => container.removeEventListener('scroll', handleScroll);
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
        <div className="roadmap__track">
          {FEATURES.map((feature, i) => (
            <article
              key={feature.id}
              className={`roadmap__card roadmap__card--${feature.color}`}
              aria-label={feature.title}
            >
              <div className="roadmap__card-tag">{feature.tag}</div>
              <div className="roadmap__card-icon" aria-hidden="true">{feature.icon}</div>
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
          {/* Espaciador al final */}
          <div className="roadmap__spacer" aria-hidden="true" />
        </div>
      </div>

      {/* Indicador de posición — puntos */}
      <div className="roadmap__dots" role="tablist" aria-label="Navegación de funcionalidades">
        {FEATURES.map((feature, i) => (
          <button
            key={feature.id}
            className={`roadmap__dot ${activeIndex === i ? 'roadmap__dot--active' : ''}`}
            onClick={() => scrollToCard(i)}
            aria-label={`Ir a ${feature.title}`}
            aria-selected={activeIndex === i}
            role="tab"
          />
        ))}
      </div>

      {/* Contador texto */}
      <p className="roadmap__counter" aria-live="polite">
        {activeIndex + 1}
      </p>
    </section>
  );
}
