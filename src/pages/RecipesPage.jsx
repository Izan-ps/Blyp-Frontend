import { useState, useRef, useEffect } from 'react';
import {
  ChefHat,
  Send, RotateCcw, Loader2,
} from 'lucide-react';
import AppNav from '../components/AppNav';
import MobilePageHeader from '../components/MobilePageHeader';
import './RecipesPage.css';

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

export default function RecipesPage() {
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
    <div className="recipes">

      {/* ── Header mobile ── */}
      <MobilePageHeader title="Recetas" navOpen={navOpen} setNavOpen={setNavOpen} />

      {/* ── Cuerpo ── */}
      <div className="recipes__body">
        <AppNav isOpen={navOpen} onClose={() => setNavOpen(false)} />

        <div className="recipes__content">

          {/* ── Header desktop ── */}
          <header className="recipes__header">
            <div className="recipes__header-title">
              <ChefHat size={28} strokeWidth={1.5} className="recipes__header-icon" />
              <h1>Recetas</h1>
            </div>
          </header>

          {/* ── Área central scrolleable ── */}
          <div className="recipes__scroll">

            {phase === 'idle' && (
              <div className="recipes__idle">
                <div className="recipes__idle-icon">
                  <ChefHat size={48} strokeWidth={1} />
                </div>
                <h2 className="recipes__idle-title">¿Qué quieres cocinar hoy?</h2>
                <p className="recipes__idle-sub">
                  Cuéntame qué te apetece y usaré los ingredientes que tienes en tu nevera para sugerirte la mejor receta.
                </p>
                <div className="recipes__sugerencias">
                  {SUGERENCIAS.map(s => (
                    <button
                      key={s}
                      className="recipes__sugerencia"
                      onClick={() => setInput(s)}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {phase === 'loading' && (
              <div className="recipes__loading">
                <Loader2 size={40} strokeWidth={1.5} className="recipes__spinner" />
                <p>Preparando tu receta con lo que tienes…</p>
              </div>
            )}

            {phase === 'result' && (
              <div className="recipes__result" ref={resultRef}>
                <div className="recipes__result-header">
                  <p className="recipes__result-prompt">"{input}"</p>
                  <button className="recipes__nueva-btn" onClick={handleNuevaReceta}>
                    <RotateCcw size={14} strokeWidth={2} />
                    Nueva receta
                  </button>
                </div>
                <div className="recipes__result-card">
                  <pre className="recipes__result-text">{receta}</pre>
                </div>
              </div>
            )}

          </div>

          {/* ── Barra de input (siempre visible abajo) ── */}
          {phase !== 'loading' && (
            <div className="recipes__input-bar">
              <textarea
                ref={textareaRef}
                className="recipes__textarea"
                placeholder="Escribe lo que quieres cocinar…"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                rows={1}
              />
              <button
                className="recipes__send-btn"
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
