import { useState, useRef, useEffect } from 'react';
import {
  ChefHat,
  Send, RotateCcw, Loader2, Clock,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AppNav from '../components/AppNav';
import MobilePageHeader from '../components/MobilePageHeader';
import './RecipesPage.css';

const API = import.meta.env.VITE_API_URL ?? 'http://localhost:8080';

const TODAS_SUGERENCIAS = [
  'Algo rápido con lo que tengo en la nevera',
  'Una cena ligera para esta noche',
  'Un desayuno proteico',
  'Algo con pollo y verduras',
  'Una comida con mucha proteína',
  'Algo vegetariano',
  'Un plato de pasta',
  'Una ensalada completa',
];

// Devuelve 4 sugerencias aleatorias excluyendo las ya usadas en la sesión.
// Cuando se agotan las no usadas, vuelve al pool completo para evitar quedarse sin sugerencias.
function sugerenciasAleatorias(usadas) {
  const disponibles = TODAS_SUGERENCIAS.filter(s => !usadas.has(s));
  const fuente = disponibles.length >= 4 ? disponibles : TODAS_SUGERENCIAS;
  return [...fuente].sort(() => Math.random() - 0.5).slice(0, 4);
}

export default function RecipesPage() {
  const { token } = useAuth();
  const [navOpen,     setNavOpen]     = useState(false);
  const [input,       setInput]       = useState('');
  // Máquina de estados de la página: idle (entrada vacía) → loading → result.
  // En estado 'result' el input-bar se oculta; el usuario puede pedir nueva receta.
  const [phase,       setPhase]       = useState('idle');
  const [receta,      setReceta]      = useState(null);
  const [usadas,      setUsadas]      = useState(new Set());
  const [sugerencias, setSugerencias] = useState(() => sugerenciasAleatorias(new Set()));

  const textareaRef = useRef(null);
  const resultRef   = useRef(null);

  useEffect(() => {
    if (phase === 'result' && resultRef.current) {
      resultRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [phase]);

  async function enviar(mensaje) {
    const msg = mensaje.trim();
    if (!msg || phase === 'loading') return;
    setInput(msg);
    setPhase('loading');
    try {
      const res = await fetch(`${API}/api/recetas/generar`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ mensaje: msg }),
      });
      const data = await res.json();
      setReceta(data);
      setPhase('result');
    } catch {
      setReceta({ error: true });
      setPhase('result');
    }
  }

  // Enter sin Shift envía el mensaje (igual que un chat). Shift+Enter inserta salto de línea.
  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      enviar(input);
    }
  }

  function handleSugerencia(s) {
    const nuevasUsadas = new Set(usadas).add(s);
    setUsadas(nuevasUsadas);
    setSugerencias(sugerenciasAleatorias(nuevasUsadas));
    enviar(s);
  }

  function handleNuevaReceta() {
    setPhase('idle');
    setReceta(null);
    setInput('');
    setTimeout(() => textareaRef.current?.focus(), 50);
  }

  return (
    <div className="recipes">

      <MobilePageHeader title="Recetas" navOpen={navOpen} setNavOpen={setNavOpen} />

      <div className="recipes__body">
        <AppNav isOpen={navOpen} onClose={() => setNavOpen(false)} />

        <div className="recipes__content">

          <header className="recipes__header">
            <div className="recipes__header-title">
              <ChefHat size={28} strokeWidth={1.5} className="recipes__header-icon" />
              <h1>Recetas</h1>
            </div>
          </header>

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
                  {sugerencias.map(s => (
                    <button
                      key={s}
                      className="recipes__sugerencia"
                      onClick={() => handleSugerencia(s)}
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

                {receta?.error ? (
                  <div className="recipes__result-card">
                    <p className="recipes__error">Ha ocurrido un error al generar la receta. Inténtalo de nuevo.</p>
                  </div>
                ) : (
                  <div className="recipes__result-card">
                    <h2 className="recipes__result-nombre">{receta?.nombre}</h2>

                    {receta?.tiempo && (
                      <p className="recipes__result-tiempo">
                        <Clock size={13} strokeWidth={2} />
                        {receta.tiempo}
                      </p>
                    )}

                    <div className="recipes__result-section">
                      <p className="recipes__result-label">Ingredientes</p>
                      <p className="recipes__result-ingredientes">
                        {(receta?.ingredientes ?? []).join(' · ')}
                      </p>
                    </div>

                    <div className="recipes__result-section">
                      <p className="recipes__result-label">Elaboración</p>
                      <p className="recipes__result-elaboracion">
                        {receta?.elaboracion}
                      </p>
                    </div>

                    {receta?.notas && (
                      <div className="recipes__result-section">
                        <p className="recipes__result-label">Información adicional</p>
                        <p className="recipes__result-notas">{receta.notas}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

          </div>

          {phase !== 'loading' && (
            <div className="recipes__input-bar">
              <textarea
                ref={textareaRef}
                className="recipes__textarea"
                placeholder="Escribe lo que quieres cocinar…"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                maxLength={300}
                rows={1}
              />
              <button
                className="recipes__send-btn"
                onClick={() => enviar(input)}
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
