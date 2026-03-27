import { useRef, useState, useEffect } from 'react';
import { Eye, Clock, ShoppingCart, BarChart2, ChefHat } from 'lucide-react';
import './RoadmapCards.css';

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
  const trackRef  = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);

  // Ajusta el padding para que la 1ª y última card puedan centrarse,
  // luego salta sin animación a la card indicada
  const setupLayout = (jumpTo = 0) => {
    const container = scrollRef.current;
    const track     = trackRef.current;
    if (!container || !track) return;

    const firstCard = track.querySelector('.roadmap__card');
    if (!firstCard) return;

    const pad = Math.max(0, (container.clientWidth - firstCard.offsetWidth) / 2);
    track.style.paddingLeft  = `${pad}px`;
    track.style.paddingRight = `${pad}px`;

    const cards = Array.from(track.querySelectorAll('.roadmap__card'));
    if (cards[jumpTo]) {
      const cardCenter = cards[jumpTo].offsetLeft + cards[jumpTo].offsetWidth / 2;
      container.scrollLeft = cardCenter - container.clientWidth / 2;
    }
  };

  // Detectar qué card está más centrada en el viewport
  const handleScroll = () => {
    const container = scrollRef.current;
    const track     = trackRef.current;
    if (!container || !track) return;

    const cards  = Array.from(track.querySelectorAll('.roadmap__card'));
    const center = container.scrollLeft + container.clientWidth / 2;
    let closest = 0, minDist = Infinity;
    cards.forEach((card, i) => {
      const dist = Math.abs(card.offsetLeft + card.offsetWidth / 2 - center);
      if (dist < minDist) { minDist = dist; closest = i; }
    });
    setActiveIndex(closest);
  };

  // Centrar la card del punto pulsado
  const scrollToCard = (index) => {
    const container = scrollRef.current;
    const track     = trackRef.current;
    if (!container || !track) return;

    const cards = Array.from(track.querySelectorAll('.roadmap__card'));
    if (!cards[index]) return;

    const cardCenter = cards[index].offsetLeft + cards[index].offsetWidth / 2;
    container.scrollTo({ left: cardCenter - container.clientWidth / 2, behavior: 'smooth' });
  };

  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;

    requestAnimationFrame(() => setupLayout(0));

    const onResize = () => setupLayout(activeIndex);
    container.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', onResize);

    return () => {
      container.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', onResize);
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

      <div className="roadmap__dots" role="tablist" aria-label="Navegación de funcionalidades">
        {FEATURES.map((_, i) => (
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
        {activeIndex + 1} / {FEATURES.length}
      </p>
    </section>
  );
}
