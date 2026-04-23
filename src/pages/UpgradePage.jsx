import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Wallet, ChefHat, ScanLine, Check, ArrowLeft, Loader2 } from 'lucide-react';
import AppNav from '../components/AppNav';
import MobilePageHeader from '../components/MobilePageHeader';
import Footer from '../components/Footer';
import './UpgradePage.css';

// ── Stub — reemplazar con llamada real al backend ─────────────────────────────
// TODO: POST /api/pagos/crear-sesion → redirigir a session.url (Stripe Checkout)
async function crearSesionPago() {
  // const res = await fetch('/api/pagos/crear-sesion', {
  //   method: 'POST',
  //   headers: { Authorization: `Bearer ${token}` },
  // });
  // const data = await res.json();
  // window.location.href = data.url; // redirige a Stripe
  throw new Error('TODO: integrar Stripe');
}
// ─────────────────────────────────────────────────────────────────────────────

const BENEFICIOS = [
  {
    icon: <Wallet size={22} strokeWidth={1.5} />,
    titulo: 'Control de gastos',
    desc: 'Registra tus tickets de compra y consulta estadísticas de gasto por mes y año.',
  },
  {
    icon: <ChefHat size={22} strokeWidth={1.5} />,
    titulo: 'Recetas con IA',
    desc: 'Genera recetas personalizadas a partir de los productos que tienes en tu nevera.',
  },
  {
    icon: <ScanLine size={22} strokeWidth={1.5} />,
    titulo: 'Más escaneos de tickets',
    desc: '4 escaneos de ticket al mes (el doble que el plan gratuito).',
  },
];

export default function UpgradePage() {
  const navigate = useNavigate();
  const [navOpen, setNavOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');

  async function handleSuscribirse() {
    setLoading(true);
    setError('');
    try {
      await crearSesionPago();
    } catch {
      setError('El sistema de pagos aún no está disponible. Vuelve pronto.');
      setLoading(false);
    }
  }

  return (
    <div className="upgrade">

      {/* ── Header mobile ── */}
      <MobilePageHeader title="Hazte Pro" navOpen={navOpen} setNavOpen={setNavOpen} />

      {/* ── Cuerpo ── */}
      <div className="upgrade__body">
        <AppNav isOpen={navOpen} onClose={() => setNavOpen(false)} />

        <div className="upgrade__content">

          {/* ── Header desktop ── */}
          <header className="upgrade__header">
            <button className="upgrade__back" onClick={() => navigate(-1)} aria-label="Volver">
              <ArrowLeft size={20} strokeWidth={1.5} />
            </button>
            <div className="upgrade__header-title">
              <Sparkles size={28} strokeWidth={1.5} className="upgrade__header-icon" />
              <h1>Hazte Pro</h1>
            </div>
          </header>

          <div className="upgrade__scroll">
            <div className="upgrade__inner">

              {/* ── Hero ── */}
              <div className="upgrade__hero">
                <div className="upgrade__hero-icon">
                  <Sparkles size={40} strokeWidth={1} />
                </div>
                <h2 className="upgrade__hero-title">Desbloquea todo Blyp</h2>
                <p className="upgrade__hero-sub">
                  Con Blyp Pro tienes acceso a todas las funcionalidades para gestionar tu hogar al completo.
                </p>
              </div>

              {/* ── Beneficios ── */}
              <div className="upgrade__beneficios">
                {BENEFICIOS.map((b) => (
                  <div key={b.titulo} className="upgrade__beneficio">
                    <div className="upgrade__beneficio-icon">{b.icon}</div>
                    <div className="upgrade__beneficio-text">
                      <span className="upgrade__beneficio-title">{b.titulo}</span>
                      <span className="upgrade__beneficio-desc">{b.desc}</span>
                    </div>
                    <Check size={18} strokeWidth={2.5} className="upgrade__beneficio-check" />
                  </div>
                ))}
              </div>

              {/* ── Precio ── */}
              <div className="upgrade__precio-card">
                <div className="upgrade__precio-info">
                  <span className="upgrade__precio-label">Blyp Pro</span>
                  <div className="upgrade__precio-amount">
                    <span className="upgrade__precio-num">2,99</span>
                    <span className="upgrade__precio-currency">€/mes</span>
                  </div>
                  <span className="upgrade__precio-sub">Cancela cuando quieras</span>
                </div>

                {error && <p className="upgrade__error">{error}</p>}

                <button
                  className="upgrade__cta btn-primary"
                  onClick={handleSuscribirse}
                  disabled={loading}
                >
                  {loading
                    ? <><Loader2 size={18} strokeWidth={2} className="upgrade__spinner" /> Redirigiendo…</>
                    : <><Sparkles size={18} strokeWidth={1.5} /> Suscribirse ahora</>
                  }
                </button>
              </div>

            </div>
            <Footer />
          </div>

        </div>
      </div>
    </div>
  );
}
