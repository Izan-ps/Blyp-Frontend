import { useState } from 'react';
import { Clock } from 'lucide-react';
import { Cabecera } from '../components/Marco';
import { pro } from '../lib/api';

const IDEAS = [
  'Algo rápido para cenar',
  'Aprovechar lo que se está acabando',
  'Un desayuno salado',
  'Comida para llevar al trabajo',
  'Algo ligero y con verdura',
];

/** Recetas con IA a partir de lo que hay en la despensa (Pro). */
export default function Recetas() {
  const [mensaje, setMensaje] = useState('');
  const [receta, setReceta] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  async function pedir(texto) {
    const m = texto.trim();
    if (!m) return;
    setMensaje(m);
    setCargando(true);
    setError('');
    try {
      setReceta(await pro.receta(m));
    } catch (e) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  }

  const pasos = (receta?.elaboracion ?? '')
    .split('\n')
    .map((p) => p.replace(/^\s*\d+[.)]\s*/, '').trim())
    .filter(Boolean);

  return (
    <>
      <Cabecera titulo="Recetas" descripcion="Dinos qué te apetece y te proponemos algo con lo que tienes en casa." />

      <form className="receta-pedir" onSubmit={(e) => { e.preventDefault(); pedir(mensaje); }}>
        <label className="sr-only" htmlFor="receta-mensaje">¿Qué te apetece?</label>
        <input
          id="receta-mensaje"
          className="input"
          placeholder="¿Qué te apetece? Por ejemplo: pasta para dos"
          maxLength={300}
          value={mensaje}
          onChange={(e) => setMensaje(e.target.value)}
        />
        <button type="submit" className="btn btn--primary" disabled={cargando || !mensaje.trim()}>
          {cargando ? <span className="spinner" /> : 'Proponer receta'}
        </button>
      </form>
      <div className="ideas">
        {IDEAS.map((i) => (
          <button key={i} type="button" className="idea" onClick={() => pedir(i)} disabled={cargando}>{i}</button>
        ))}
      </div>

      {error && (
        <div className="error-bloque" style={{ marginTop: 20 }} role="alert">
          <span>{error}</span>
          <button type="button" className="btn btn--secondary btn--sm" onClick={() => pedir(mensaje)} disabled={cargando}>Reintentar</button>
        </div>
      )}

      {cargando && !receta && (
        <div className="receta" aria-busy="true">
          <div className="skeleton" style={{ height: 26, width: '50%' }} />
          <div className="skeleton" style={{ height: 14, width: '30%', marginTop: 12 }} />
          <div className="skeleton" style={{ height: 120, marginTop: 24 }} />
        </div>
      )}

      {receta && (
        <article className={`receta${cargando ? ' is-cargando' : ''}`}>
          <header className="receta__cabecera">
            <h2>{receta.nombre}</h2>
            {receta.tiempo && <span className="receta__tiempo"><Clock aria-hidden="true" /> {receta.tiempo}</span>}
          </header>
          <div className="receta__cuerpo">
            <section>
              <h3>Ingredientes</h3>
              <ul className="receta__ingredientes">
                {(receta.ingredientes ?? []).map((i) => <li key={i}>{i}</li>)}
              </ul>
            </section>
            <section>
              <h3>Elaboración</h3>
              <ol className="receta__pasos">
                {pasos.map((p, n) => <li key={n}><span className="num">{n + 1}</span><p>{p}</p></li>)}
              </ol>
            </section>
          </div>
          {receta.notas && <p className="explicacion">{receta.notas}</p>}
        </article>
      )}
    </>
  );
}
