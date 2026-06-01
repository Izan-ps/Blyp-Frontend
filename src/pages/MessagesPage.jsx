import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MessageSquare, AlertTriangle, CheckCircle, Info, Trash2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AppNav from '../components/AppNav';
import MobilePageHeader from '../components/MobilePageHeader';
import Footer from '../components/Footer';
import { fetchMensajes, deleteMensaje } from '../utils/api';
import './MessagesPage.css';

const TIPO_META = {
  warning: { icon: AlertTriangle, label: 'Aviso'       },
  ok:      { icon: CheckCircle,   label: 'Completado'  },
  info:    { icon: Info,          label: 'Información' },
};

const HOY = new Date();

function diasDesdeHoy(fechaStr) {
  const d = new Date(fechaStr + 'T00:00:00');
  return Math.floor((HOY - d) / 86400000);
}

function formatFecha(fechaStr) {
  const d = new Date(fechaStr + 'T00:00:00');
  return d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function MessagesPage() {
  const { user } = useAuth();
  const isPro = user?.isPro ?? false;

  const navigate = useNavigate();
  const [navOpen, setNavOpen] = useState(false);
  const [filtroMovil, setFiltroMovil] = useState('recientes');
  const [mensajes, setMensajes] = useState([]);
  const [cargando, setCargando] = useState(true);

  // En escritorio (≥1024px) los mensajes se muestran en el aside del Dashboard,
  // por lo que esta página solo existe para móvil. Si se accede desde escritorio, redirige.
  useEffect(() => {
    if (window.innerWidth >= 1024) navigate('/dashboard', { replace: true });
  }, [navigate]);

  useEffect(() => {
    fetchMensajes()
      .then(setMensajes)
      .catch(() => setMensajes([]))
      .finally(() => setCargando(false));

    function handleFocus() {
      fetchMensajes().then(setMensajes).catch(() => {});
    }
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, []);

  async function handleEliminar(e, id) {
    e.stopPropagation();
    await deleteMensaje(id).catch(() => {});
    setMensajes(prev => prev.filter(m => m.id !== id));
  }

  const avisos    = mensajes.filter(m => m.tipo === 'warning').length;
  const recientes = mensajes.filter(m => diasDesdeHoy(m.fecha) <= 7);
  const historico = mensajes;

  return (
    <div className="messages">

      <MobilePageHeader title="Mensajes" navOpen={navOpen} setNavOpen={setNavOpen} />

      <div className="messages__body">
        <AppNav isOpen={navOpen} onClose={() => setNavOpen(false)} />

        <div className="messages__content">

          <header className="messages__header">
            <div className="messages__header-title">
              <MessageSquare size={28} strokeWidth={1.5} className="messages__header-icon" />
              <h1>Mensajes</h1>
            </div>
            <div className="messages__header-stats">
              <span className="messages__stat">{mensajes.length} mensajes</span>
              {avisos > 0 && (
                <span className="messages__stat mensajes__stat--warn">
                  <AlertTriangle size={14} strokeWidth={2} />
                  {avisos} {avisos === 1 ? 'aviso' : 'avisos'}
                </span>
              )}
            </div>
          </header>

          <div className="messages__filter-bar">
            <button
              className={`messages__filter-btn${filtroMovil === 'recientes' ? ' messages__filter-btn--active' : ''}`}
              onClick={() => setFiltroMovil('recientes')}
            >
              Últimos 7 días
            </button>
            <button
              className={`messages__filter-btn${filtroMovil === 'historico' ? ' messages__filter-btn--active' : ''}`}
              onClick={() => setFiltroMovil('historico')}
            >
              Histórico
            </button>
          </div>

          <div className="messages__main">
            {cargando ? (
              <p className="messages__empty">Cargando…</p>
            ) : mensajes.length === 0 ? (
              <p className="messages__empty">No tienes mensajes.</p>
            ) : (
              <div className="messages__groups">
                {[
                  { label: 'Últimos 7 días', items: recientes, key: 'recientes' },
                  { label: 'Histórico',      items: historico, key: 'historico' },
                ].map(({ label, items, key }) => items.length > 0 && (
                  <section key={label} className={`messages__group${filtroMovil !== key ? ' messages__group--hidden-mobile' : ''}`}>
                    <h2 className="messages__group-title">{label}</h2>
                    <ul className="messages__list">
                      {items.map(msg => {
                        const meta = TIPO_META[msg.tipo] ?? TIPO_META.info;
                        const Icon = meta.icon;
                        return (
                          <li key={msg.id} className={`message-item mensaje-item--${msg.tipo}`}>
                            <div className="message-item__icon-wrap">
                              <Icon size={18} strokeWidth={1.5} />
                            </div>
                            <div className="message-item__body">
                              <p className="message-item__texto">{msg.texto}</p>
                              <span className="message-item__meta">
                                <span className="message-item__tipo">{meta.label}</span>
                                · {formatFecha(msg.fecha)}
                              </span>
                            </div>
                            <button
                              className="message-item__delete"
                              onClick={e => handleEliminar(e, msg.id)}
                              title="Eliminar"
                            >
                              <Trash2 size={14} strokeWidth={1.5} />
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </section>
                ))}
              </div>
            )}
          </div>

          <Footer />
        </div>
      </div>
    </div>
  );
}
