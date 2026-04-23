import { Camera, Brain, Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import './FeaturesSection.css';

export default function FeaturesSection() {
  const { t } = useTranslation();

  const HOW_IT_WORKS = [
    { icon: Camera,   title: t('features.step1_title'), desc: t('features.step1_desc') },
    { icon: Brain,    title: t('features.step2_title'), desc: t('features.step2_desc') },
    { icon: Sparkles, title: t('features.step3_title'), desc: t('features.step3_desc') },
  ];

  return (
    <section className="features" aria-labelledby="features-title">
      <div className="container">

        <div className="features__header">
          <span className="features__label">{t('features.label')}</span>
          <h2 id="features-title" className="features__title">
            {t('features.title_line1')}<br />
            {t('features.title_line2')}
          </h2>
          <p className="features__intro">
            {t('features.intro_before')}<strong>{t('features.intro_highlight')}</strong>{t('features.intro_after')}
          </p>
        </div>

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
