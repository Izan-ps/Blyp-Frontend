import { useRef } from 'react';
import { Link } from 'react-router-dom';
import Logo from './Logo';

/** Marco de las pantallas de acceso. */
export function MarcoAcceso({ titulo, subtitulo, children, pie }) {
  return (
    <div className="acceso">
      <header className="acceso__cabecera">
        <Link to="/" aria-label="Blyp, inicio"><Logo /></Link>
      </header>
      <main className="acceso__centro">
        <div className="acceso__caja">
          <h1 className="acceso__titulo">{titulo}</h1>
          {subtitulo && <p className="acceso__subtitulo">{subtitulo}</p>}
          {children}
        </div>
        {pie && <p className="acceso__pie">{pie}</p>}
      </main>
      <footer className="acceso__legal">
        <Link to="/privacidad">Privacidad</Link>
        <Link to="/terminos">Términos</Link>
      </footer>
    </div>
  );
}

const LARGO = 6;

/** Seis casillas para el código del correo. Admite pegar el código entero. */
export function CampoCodigo({ valor, onCambio, deshabilitado }) {
  const refs = useRef([]);
  const digitos = Array.from({ length: LARGO }, (_, i) => valor[i] ?? '');

  function poner(i, v) {
    const d = v.replace(/\D/g, '');
    if (d.length > 1) {
      const nuevo = (valor.slice(0, i) + d).slice(0, LARGO);
      onCambio(nuevo);
      refs.current[Math.min(nuevo.length, LARGO - 1)]?.focus();
      return;
    }
    const arr = [...digitos];
    arr[i] = d;
    onCambio(arr.join('').slice(0, LARGO));
    if (d && i < LARGO - 1) refs.current[i + 1]?.focus();
  }

  return (
    <div className="codigo" role="group" aria-label="Código de 6 dígitos">
      {digitos.map((d, i) => (
        <input
          key={i}
          ref={(el) => { refs.current[i] = el; }}
          className="codigo__casilla num"
          inputMode="numeric"
          autoComplete={i === 0 ? 'one-time-code' : 'off'}
          aria-label={`Dígito ${i + 1}`}
          maxLength={LARGO}
          value={d}
          disabled={deshabilitado}
          autoFocus={i === 0}
          onChange={(e) => poner(i, e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Backspace' && !d && i > 0) refs.current[i - 1]?.focus();
            if (e.key === 'ArrowLeft' && i > 0) refs.current[i - 1]?.focus();
            if (e.key === 'ArrowRight' && i < LARGO - 1) refs.current[i + 1]?.focus();
          }}
          onFocus={(e) => e.target.select()}
        />
      ))}
    </div>
  );
}
