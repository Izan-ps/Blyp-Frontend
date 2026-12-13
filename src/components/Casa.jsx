import { useEffect, useState } from 'react';
import { Home, Share2, UserMinus } from 'lucide-react';
import { hogar } from '../lib/api';
import { useAvisos } from './Avisos';
import { useSesion } from '../lib/sesion';

/**
 * Compartir la despensa con quien vive contigo: el dueño invita con un código; quien se une ve y cambia
 * la misma despensa y la misma lista. El cupo de tickets es uno por casa.
 */
export default function Casa() {
  const avisar = useAvisos();
  const { refrescar } = useSesion();
  const [casa, setCasa] = useState(null);
  const [codigo, setCodigo] = useState('');
  const [ocupado, setOcupado] = useState(false);

  useEffect(() => { hogar.estado().then(setCasa).catch(() => {}); }, []);

  async function hacer(accion, mensaje) {
    setOcupado(true);
    try {
      const r = await accion();
      if (r && r.rol) setCasa(r); else setCasa(await hogar.estado());
      if (mensaje) avisar(mensaje);
      refrescar?.();
    } catch (e) {
      avisar(e.message, { tipo: 'error' });
    } finally {
      setOcupado(false);
    }
  }

  async function compartir(c) {
    const texto = `Comparte nuestra despensa en Blyp: entra en ${window.location.origin}/cuenta y pon el código ${c}`;
    try {
      if (navigator.share) await navigator.share({ text: texto });
      else { await navigator.clipboard.writeText(texto); avisar('Invitación copiada'); }
    } catch { /* cancelado */ }
  }

  if (!casa) return null;
  const otros = casa.miembros ?? [];

  return (
    <section className="ajuste">
      <div className="ajuste__titulo">
        <h2><Home aria-hidden="true" /> Tu casa</h2>
        <p>Comparte la despensa y la lista con quien vive contigo: lo que uno apunta o tacha, lo ven los demás. Los tickets del mes y los dictados de la despensa son de toda la casa.</p>
      </div>
      <div className="ajuste__cuerpo">
        {casa.rol === 'miembro' ? (
          <>
            <p><Home size={16} aria-hidden="true" /> Compartes la casa de <strong>{casa.dueno?.nombre}</strong>{otros.length > 1 ? ` con ${otros.length - 1} persona${otros.length > 2 ? 's' : ''} más` : ''}.</p>
            <div><button type="button" className="btn btn--secondary" disabled={ocupado}
              onClick={() => { if (confirm('¿Dejar de compartir? Volverás a tu despensa de antes.')) hacer(hogar.salir, 'Has salido de la casa'); }}>
              Dejar de compartir
            </button></div>
          </>
        ) : (
          <>
            {otros.length > 0 && (
              <ul className="casa__lista">
                {otros.map((m) => (
                  <li key={m.id}>
                    <span>{m.nombre}</span>
                    <button type="button" className="icon-btn" aria-label={`Quitar a ${m.nombre} de tu casa`} disabled={ocupado}
                      onClick={() => { if (confirm(`¿Quitar a ${m.nombre}? Volverá a su despensa.`)) hacer(() => hogar.quitar(m.id), `${m.nombre} ya no comparte tu casa`); }}>
                      <UserMinus size={18} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {casa.codigo ? (
              <div className="casa__codigo">
                <p className="hint">Código para unirse a tu casa (hasta {casa.maximo} personas):</p>
                <p className="casa__numero num">{casa.codigo}</p>
                <div className="casa__botones">
                  <button type="button" className="btn btn--primary" onClick={() => compartir(casa.codigo)}><Share2 size={18} /> Invitar</button>
                  <button type="button" className="btn btn--ghost" disabled={ocupado} onClick={() => hacer(hogar.invitar, 'Código nuevo: el anterior ya no vale')}>Cambiar código</button>
                </div>
              </div>
            ) : (
              <div><button type="button" className="btn btn--primary" disabled={ocupado} onClick={() => hacer(hogar.invitar)}>Invitar a alguien de casa</button></div>
            )}
            {otros.length === 0 && (
              <form className="casa__unirse" onSubmit={(e) => { e.preventDefault(); hacer(() => hogar.unirse(codigo), 'Ya compartís despensa'); }}>
                <label className="label" htmlFor="codigo-casa">¿Te han invitado? Pon su código</label>
                <div className="casa__fila">
                  <input id="codigo-casa" className="input" value={codigo} onChange={(e) => setCodigo(e.target.value)} placeholder="Por ejemplo, K7M2QX9A" maxLength={12} autoCapitalize="characters" />
                  <button type="submit" className="btn btn--secondary" disabled={ocupado || codigo.trim().length < 6}>Unirme</button>
                </div>
                <p className="hint">Al unirte verás la despensa de esa casa. La tuya de ahora se guarda por si un día sales.</p>
              </form>
            )}
          </>
        )}
      </div>
    </section>
  );
}
