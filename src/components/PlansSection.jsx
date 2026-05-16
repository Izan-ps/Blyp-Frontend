import { Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import { usePlanes } from '../hooks/usePlanes';
import './PlansSection.css';

export default function PlansSection() {
  const planes = usePlanes();
  return (
    <section className="plans" aria-labelledby="plans-title">
      <div className="container">

        <div className="plans__header">
          <span className="plans__label">Planes</span>
          <h2 id="plans-title" className="plans__title">
            Elige cómo quieres<br />
            usar Blyp
          </h2>
          <p className="plans__subtitle">
            Empieza gratis con lo esencial. Pasa a Pro cuando quieras más.
          </p>
        </div>

        <div className="plans__grid">

          {/* ── Plan Normal ── */}
          <article className="plan-card plan-card--normal" aria-label="Plan Normal">
            <div className="plan-card__top">
              <span className="plan-card__badge plan-card__badge--normal">Normal</span>
              <span className="plan-card__price">Gratis</span>
              <p className="plan-card__desc">
                Accede a lo esencial para gestionar tu nevera sin coste alguno.
              </p>
            </div>

            <ul className="plan-card__features" aria-label="Características del plan Normal">
              {[
                'Control de inventario completo',
                'Listas de la compra',
                `${planes.user.ticketsMes} lecturas de ticket al mes`,
              ].map((feat, i) => (
                <li key={i} className="plan-card__feature">
                  <span className="plan-card__check plan-card__check--normal" aria-hidden="true">
                    <Check size={13} strokeWidth={2.5} />
                  </span>
                  {feat}
                </li>
              ))}
            </ul>

            <Link to="/register" className="plan-card__cta plan-card__cta--normal">
              Crear cuenta gratis
            </Link>
          </article>

          {/* ── Plan Pro ── */}
          <article className="plan-card plan-card--pro" aria-label="Plan Pro">
            <div className="plan-card__pro-glow" aria-hidden="true" />

            <div className="plan-card__top">
              <span className="plan-card__badge plan-card__badge--pro">Pro</span>
              <span className="plan-card__price plan-card__price--pro">Próximamente</span>
              <p className="plan-card__desc">
                Desbloquea el análisis de gastos, recetas con IA y lecturas semanales ilimitadas.
              </p>
            </div>

            <ul className="plan-card__features" aria-label="Características del plan Pro">
              {[
                'Todo lo del plan Normal',
                'Análisis de gastos detallado',
                'Recetas personalizadas con IA',
                `${planes.pro.ticketsMes} lecturas de ticket al mes`,
              ].map((feat, i) => (
                <li key={i} className="plan-card__feature">
                  <span className="plan-card__check plan-card__check--pro" aria-hidden="true">
                    <Check size={13} strokeWidth={2.5} />
                  </span>
                  {feat}
                </li>
              ))}
            </ul>

            <button className="plan-card__cta plan-card__cta--pro" disabled aria-disabled="true">
              Próximamente
            </button>
          </article>

        </div>
      </div>
    </section>
  );
}
