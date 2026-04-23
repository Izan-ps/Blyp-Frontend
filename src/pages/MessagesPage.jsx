import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MessageSquare, AlertTriangle, CheckCircle, Info,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AppNav from '../components/AppNav';
import MobilePageHeader from '../components/MobilePageHeader';
import Footer from '../components/Footer';
import './MessagesPage.css';

const TIPO_META = {
  warning: { icon: AlertTriangle, label: 'Aviso'        },
  ok:    { icon: CheckCircle,   label: 'Completado'   },
  info:  { icon: Info,          label: 'Información'  },
};

// ── Datos de ejemplo — se sustituirán por llamadas al servidor ──
const MENSAJES_INICIALES = [
  { id: 1,  texto: 'Tienes 3 productos con poco stock.',          tipo: 'warning', fecha: '2026-03-28' },
  { id: 2,  texto: 'Añadiste 3 productos nuevos.',                tipo: 'info',  fecha: '2026-03-28' },
  { id: 3,  texto: 'Tu lista de la compra está lista.',           tipo: 'ok',    fecha: '2026-03-27' },
  { id: 4,  texto: 'Hay 2 productos sin categoría en tu nevera.', tipo: 'warning', fecha: '2026-03-27' },
  { id: 5,  texto: 'Sincronización completada correctamente.',    tipo: 'ok',    fecha: '2026-03-26' },
  { id: 6,  texto: 'Tienes 5 productos sin categoría.',           tipo: 'info',  fecha: '2026-03-25' },
  { id: 7,  texto: 'Nueva lista compartida contigo.',             tipo: 'warning', fecha: '2026-03-24' },
  { id: 8,  texto: 'Receta sugerida: tortilla de patatas.',       tipo: 'info',  fecha: '2026-03-10' },
  { id: 9,  texto: 'Se vaciaron 2 productos de tu nevera.',       tipo: 'ok',    fecha: '2026-03-08' },
  { id: 10, texto: 'Actualiza tu lista antes de ir al súper.',    tipo: 'info',  fecha: '2026-03-05' },
  { id: 11, texto: 'Stock bajo: solo queda 1 ud de mantequilla.', tipo: 'warning', fecha: '2026-02-20' },
  { id: 12, texto: 'Blyp ha analizado tu nevera con éxito.',      tipo: 'ok',    fecha: '2026-02-14' },
];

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

  useEffect(() => {
    if (window.innerWidth >= 1024) navigate('/dashboard', { replace: true });
  }, [navigate]);
  const [filtroMovil, setFiltroMovil] = useState('recientes');

  const avisos     = MENSAJES_INICIALES.filter(m => m.tipo === 'warning').length;
  const recientes = MENSAJES_INICIALES.filter(m => diasDesdeHoy(m.fecha) <= 7);
  const historico = MENSAJES_INICIALES;

  return (
    <div className="messages">

      {/* ── Header mobile ── */}
      <MobilePageHeader title="Mensajes" navOpen={navOpen} setNavOpen={setNavOpen} />

      {/* ── Cuerpo ── */}
      <div className="messages__body">
        <AppNav isOpen={navOpen} onClose={() => setNavOpen(false)} />

        <div className="messages__content">

          {/* Header desktop */}
          <header className="messages__header">
            <div className="messages__header-title">
              <MessageSquare size={28} strokeWidth={1.5} className="messages__header-icon" />
              <h1>Mensajes</h1>
            </div>
            <div className="messages__header-stats">
              <span className="messages__stat">{MENSAJES_INICIALES.length} mensajes</span>
              {avisos > 0 && (
                <span className="messages__stat mensajes__stat--warn">
                  <AlertTriangle size={14} strokeWidth={2} />
                  {avisos} {avisos === 1 ? 'aviso' : 'avisos'}
                </span>
              )}
            </div>
          </header>

          {/* Filtro móvil */}
          <div className="messages__filter-bar">
            <button
              className={`messages__filter-btn${filtroMovil === 'recientes' ? ' mensajes__filter-btn--active' : ''}`}
              onClick={() => setFiltroMovil('recientes')}
            >
              Últimos 7 días
            </button>
            <button
              className={`messages__filter-btn${filtroMovil === 'historico' ? ' mensajes__filter-btn--active' : ''}`}
              onClick={() => setFiltroMovil('historico')}
            >
              Histórico
            </button>
          </div>

          {/* Lista de mensajes */}
          <div className="messages__main">
            <div className="messages__groups">
              {[
                { label: 'Últimos 7 días', items: recientes,  key: 'recientes' },
                { label: 'Histórico',      items: historico,  key: 'historico' },
              ].map(({ label, items, key }) => items.length > 0 && (
                <section key={label} className={`messages__group${filtroMovil !== key ? ' mensajes__group--hidden-mobile' : ''}`}>
                  <h2 className="messages__group-title">{label}</h2>
                  <ul className="messages__list">
                    {items.map(msg => {
                      const meta = TIPO_META[msg.tipo];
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
                        </li>
                      );
                    })}
                  </ul>
                </section>
              ))}
            </div>
          </div>

          <Footer />
        </div>
      </div>
    </div>
  );
}
