import { useState, useRef, useEffect } from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  ChefHat, Home, Refrigerator, ClipboardList,
  Wallet, UserCircle, Lock, Menu, X,
  Send, RotateCcw, Loader2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AppNav from '../components/AppNav';
import './RecetasPage.css';

const MOBILE_NAV = [
  { to: '/dashboard', icon: Home,          label: 'Inicio'             },
  { to: '/nevera',    icon: Refrigerator,  label: 'Nevera'             },
  { to: '/listas',    icon: ClipboardList, label: 'Listas'             },
  { to: '/gastos',    icon: Wallet,        label: 'Gastos',  pro: true },
  { to: '/recetas',   icon: ChefHat,       label: 'Recetas', pro: true },
  { to: '/cuenta',    icon: UserCircle,    label: 'Cuenta'             },
];

const SUGERENCIAS = [
  'Algo rápido con lo que tengo en la nevera',
  'Una cena ligera para esta noche',
  'Un desayuno proteico',
  'Algo con pollo y verduras',
];

// ── Stub — reemplazar con llamada real al backend ─────────────────────────
// TODO: POST /api/recetas/generar
// El back añade los ingredientes del usuario desde la BD antes de llamar a la IA
async function generarReceta(mensaje) {
  // const res  = await fetch('/api/recetas/generar', {
  //   method:  'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body:    JSON.stringify({ mensaje }),
  // });
  // const data = await res.json();
  // return data.receta; // string con la respuesta de la IA

  // Mock temporal:
  await new Promise(r => setTimeout(r, 2200));
  return `Tortilla de patatas express

Con lo que tienes en la nevera puedes preparar una tortilla de patatas perfecta.

Ingredientes:
• 4 huevos
• 2 patatas medianas
• ½ cebolla (opcional)
• Aceite de oliva y sal al gusto

Preparación:
1. Pela y corta las patatas en láminas finas. Corta la cebolla en juliana.
2. Calienta abundante aceite en una sartén y pocha las patatas y la cebolla a fuego medio durante 15 minutos, hasta que estén tiernas.
3. Bate los huevos con una pizca de sal. Escurre las patatas, mézclalas con el huevo batido y deja reposar 5 minutos.
4. Vierte la mezcla en una sartén con un poco de aceite caliente. Cuaja a fuego medio-bajo unos 3 minutos por cada lado.

Puedes acompañarla con la lechuga romana y los tomates cherry que también tienes en la nevera. ¡Lista en menos de 30 minutos!`;
}
// ──────────────────────────────────────────────────────────────────────────

export default function RecetasPage() {
  const { user } = useAuth();
  const isPro = user?.isPro ?? false;

  const [navOpen, setNavOpen] = useState(false);
  const [input,   setInput]   = useState('');
  const [phase,   setPhase]   = useState('idle'); // 'idle' | 'loading' | 'result'
  const [receta,  setReceta]  = useState('');

  const textareaRef = useRef(null);
  const resultRef   = useRef(null);


  useEffect(() => {
    if (phase === 'result' && resultRef.current) {
      resultRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [phase]);

  async function handleEnviar() {
    if (!input.trim() || phase === 'loading') return;
    setPhase('loading');
    try {
      const respuesta = await generarReceta(input.trim());
      setReceta(respuesta);
      setPhase('result');
    } catch {
      setReceta('Ha ocurrido un error al generar la receta. Inténtalo de nuevo.');
      setPhase('result');
    }
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleEnviar();
    }
  }

  function handleNuevaReceta() {
    setPhase('idle');
    setReceta('');
    setInput('');
    setTimeout(() => textareaRef.current?.focus(), 50);
  }

  return (
    <div className="recetas">

      {/* ── Header mobile ── */}
      <div className={`recetas__mobile-header${navOpen ? ' recetas__mobile-header--nav-open' : ''}`}>
        <Link to="/dashboard" className="recetas__mobile-logo-link">
          <img
            src={isPro ? '/Blyp-Pro-Icon.svg' : '/Blyp-Normal-Icon.svg'}
            alt="Blyp"
            className="recetas__mobile-logo"
          />
        </Link>
        <span className="recetas__mobile-title">Recetas</span>

        <nav className={`recetas__mobile-nav ${navOpen ? 'recetas__mobile-nav--open' : ''}`}>
          {MOBILE_NAV.map(({ to, icon: Icon, label, pro }) => {
            const locked = pro && !isPro;
            return (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `mobile-nav__link ${isActive ? 'mobile-nav__link--active' : ''} ${locked ? 'mobile-nav__link--locked' : ''}`
                }
                onClick={locked ? e => e.preventDefault() : () => setNavOpen(false)}
              >
                <Icon size={16} strokeWidth={1.5} />
                <span>{label}</span>
                {locked && <Lock size={10} className="mobile-nav__lock" />}
              </NavLink>
            );
          })}
        </nav>

        <button
          className="recetas__mobile-hamburger"
          onClick={() => setNavOpen(v => !v)}
          aria-label={navOpen ? 'Cerrar navegación' : 'Abrir navegación'}
        >
          {navOpen ? <X size={20} strokeWidth={1.5} /> : <Menu size={20} strokeWidth={1.5} />}
        </button>
      </div>

      {/* ── Cuerpo ── */}
      <div className="recetas__body">
        <AppNav isOpen={navOpen} onClose={() => setNavOpen(false)} />

        <div className="recetas__content">

          {/* ── Header desktop ── */}
          <header className="recetas__header">
            <div className="recetas__header-title">
              <ChefHat size={28} strokeWidth={1.5} className="recetas__header-icon" />
              <h1>Recetas</h1>
            </div>
          </header>

          {/* ── Área central scrolleable ── */}
          <div className="recetas__scroll">

            {phase === 'idle' && (
              <div className="recetas__idle">
                <div className="recetas__idle-icon">
                  <ChefHat size={48} strokeWidth={1} />
                </div>
                <h2 className="recetas__idle-title">¿Qué quieres cocinar hoy?</h2>
                <p className="recetas__idle-sub">
                  Cuéntame qué te apetece y usaré los ingredientes que tienes en tu nevera para sugerirte la mejor receta.
                </p>
                <div className="recetas__sugerencias">
                  {SUGERENCIAS.map(s => (
                    <button
                      key={s}
                      className="recetas__sugerencia"
                      onClick={() => setInput(s)}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {phase === 'loading' && (
              <div className="recetas__loading">
                <Loader2 size={40} strokeWidth={1.5} className="recetas__spinner" />
                <p>Preparando tu receta con lo que tienes…</p>
              </div>
            )}

            {phase === 'result' && (
              <div className="recetas__result" ref={resultRef}>
                <div className="recetas__result-header">
                  <p className="recetas__result-prompt">"{input}"</p>
                  <button className="recetas__nueva-btn" onClick={handleNuevaReceta}>
                    <RotateCcw size={14} strokeWidth={2} />
                    Nueva receta
                  </button>
                </div>
                <div className="recetas__result-card">
                  <pre className="recetas__result-text">{receta}</pre>
                </div>
              </div>
            )}

          </div>

          {/* ── Barra de input (siempre visible abajo) ── */}
          {phase !== 'loading' && (
            <div className="recetas__input-bar">
              <textarea
                ref={textareaRef}
                className="recetas__textarea"
                placeholder="Escribe lo que quieres cocinar…"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                rows={1}
              />
              <button
                className="recetas__send-btn"
                onClick={handleEnviar}
                disabled={!input.trim()}
                aria-label="Enviar"
              >
                <Send size={18} strokeWidth={2} />
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
