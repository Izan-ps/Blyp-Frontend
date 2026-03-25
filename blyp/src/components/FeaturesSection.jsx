import { Camera, Brain, Sparkles } from 'lucide-react';
import './FeaturesSection.css';

/**
 * FeaturesSection — Explica qué es Blyp y cómo funciona la entrada/salida
 */

const HOW_IT_WORKS = [
  {
    icon: Camera,
    title: 'Registra tu compra',
    desc: 'Escanea el ticket con la cámara, usa el código de barras o RFID. Blyp añade todo automáticamente.',
  },
  {
    icon: Brain,
    title: 'Blyp analiza y aprende',
    desc: 'Detecta caducidades, hábitos de consumo y qué productos necesitas reponer.',
  },
  {
    icon: Sparkles,
    title: 'Tú decides, sin esfuerzo',
    desc: 'Recibe recetas, alertas y listas de compra generadas para ti. Tu nevera, siempre al día.',
  },
];

export default function FeaturesSection() {
  return (
    <section className="features" aria-labelledby="features-title">
      <div className="container">

        {/* Cabecera */}
        <div className="features__header">
          <span className="features__label">¿Qué es Blyp?</span>
          <h2 id="features-title" className="features__title">
            La gestión inteligente<br />
            de tu alimentación
          </h2>
          <p className="features__intro">
            Cada año, los hogares españoles desperdician más de <strong>76 kg de alimentos</strong>. Blyp automatiza el control de tu inventario para que nunca más pierdas lo que tienes en casa.
          </p>
        </div>

        {/* Cómo funciona */}
        <div className="features__steps">
          {HOW_IT_WORKS.map((step, i) => (
            <article key={i} className="features__step" aria-label={step.title}>
              <div className="features__step-number" aria-hidden="true">0{i + 1}</div>
              <div className="features__step-icon" aria-hidden="true">
                <step.icon size={28} strokeWidth={1.5} />
              </div>
              <h3 className="features__step-title">{step.title}</h3>
              <p className="features__step-desc">{step.desc}</p>
            </article>
          ))}
        </div>

      </div>
    </section>
  );
}