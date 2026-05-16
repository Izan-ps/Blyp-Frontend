import { useState, useEffect } from 'react';
import { Wallet, Receipt } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AppNav from '../components/AppNav';
import MobilePageHeader from '../components/MobilePageHeader';
import Footer from '../components/Footer';
import './ExpensesPage.css';

const API = import.meta.env.VITE_API_URL ?? 'http://localhost:8080';

function fmt(n) {
  return Number(n).toLocaleString('es-ES', { style: 'currency', currency: 'EUR' });
}

function fmtFecha(dateStr) {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('es-ES', {
    day: 'numeric', month: 'short', year: 'numeric',
  });
}

export default function ExpensesPage() {
  const { token } = useAuth();
  const [navOpen, setNavOpen] = useState(false);
  const [periodo, setPeriodo] = useState('mes');
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`${API}/api/tickets/gastos?periodo=${periodo}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, [periodo, token]);

  const categorias = data?.categorias ?? [];
  const tickets    = data?.tickets    ?? [];
  const total      = data?.total      ?? 0;
  const maxCat     = categorias.length > 0 ? Math.max(...categorias.map(c => Number(c.total))) : 1;

  return (
    <div className="expenses">

      <MobilePageHeader title="Mis Gastos" navOpen={navOpen} setNavOpen={setNavOpen} />

      <div className="expenses__body">
        <AppNav isOpen={navOpen} onClose={() => setNavOpen(false)} />

        <div className="expenses__content">

          <header className="expenses__header">
            <div className="expenses__header-title">
              <Wallet size={28} strokeWidth={1.5} className="expenses__header-icon" />
              <h1>Mis Gastos</h1>
            </div>

            <div className="expenses__periodo">
              <button
                className={`expenses__periodo-btn${periodo === 'mes' ? ' expenses__periodo-btn--active' : ''}`}
                onClick={() => setPeriodo('mes')}
              >
                Este mes
              </button>
              <button
                className={`expenses__periodo-btn${periodo === 'año' ? ' expenses__periodo-btn--active' : ''}`}
                onClick={() => setPeriodo('año')}
              >
                Este año
              </button>
            </div>
          </header>

          <div className="expenses__scroll">
            <div className="expenses__inner">

              {loading ? (
                <div className="expenses__empty">Cargando…</div>
              ) : (
                <div className="expenses__grid">

                  {/* ── Total ── */}
                  <div className="expense-card expense-card--total">
                    <div className="expense-card__total-info">
                      <p className="expense-card__total-label">
                        Gasto total {periodo === 'mes' ? 'este mes' : 'este año'}
                      </p>
                      <p className="expense-card__total-sub">en alimentación</p>
                    </div>
                    <p className="expense-card__total-amount">{fmt(total)}</p>
                  </div>

                  {/* ── Por categoría ── */}
                  <div className="expense-card">
                    <div className="expense-card__header">
                      <span className="expense-card__title">Por categoría</span>
                    </div>
                    {categorias.length === 0 ? (
                      <p className="expenses__empty-small">Sin datos para este periodo</p>
                    ) : (
                      <ul className="expense-card__list expense-card__list--spread">
                        {categorias.map((c, i) => (
                          <li key={c.categoria} className="expense-bar">
                            <div className="expense-bar__meta">
                              <span className="expense-bar__rank">#{i + 1}</span>
                              <span className="expense-bar__nombre">{c.categoria}</span>
                              <span className="expense-bar__qty">{fmt(c.total)}</span>
                            </div>
                            <div className="expense-bar__track">
                              <div
                                className="expense-bar__fill expense-bar__fill--up"
                                style={{ width: `${(Number(c.total) / maxCat) * 100}%` }}
                              />
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {/* ── Historial de tickets ── */}
                  <div className="expense-card">
                    <div className="expense-card__header">
                      <Receipt size={15} strokeWidth={1.5} className="expense-card__icon" />
                      <span className="expense-card__title">Tickets registrados</span>
                    </div>
                    {tickets.length === 0 ? (
                      <p className="expenses__empty-small">No hay tickets en este periodo</p>
                    ) : (
                      <ul className="expense-card__list">
                        {tickets.map(t => (
                          <li key={t.id} className="expense-bar">
                            <div className="expense-bar__meta">
                              <span className="expense-bar__nombre">
                                {t.tienda ? `${t.tienda} · ` : ''}{fmtFecha(t.fecha)}
                              </span>
                              <span className="expense-bar__qty">{fmt(t.total)}</span>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                </div>
              )}

            </div>
            <Footer />
          </div>

        </div>
      </div>
    </div>
  );
}
