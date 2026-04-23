import { useState } from 'react';
import {
  Wallet,
  TrendingUp, TrendingDown,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AppNav from '../components/AppNav';
import MobilePageHeader from '../components/MobilePageHeader';
import Footer from '../components/Footer';
import './ExpensesPage.css';

// ── Mock data — sustituir por llamadas al servidor ─────────────────────────
// TODO: reemplazar con GET /api/gastos?periodo=mes|año
const MOCK_STATS = {
  mes: {
    total: 187.43,
    masCons: [
      { nombre: 'Leche entera',   cantidad: 8,  gasto: 12.40 },
      { nombre: 'Yogur natural',  cantidad: 12, gasto:  8.90 },
      { nombre: 'Pan de molde',   cantidad: 6,  gasto:  7.20 },
    ],
    menosCons: [
      { nombre: 'Salmón ahumado', cantidad: 1,  gasto:  5.60 },
      { nombre: 'Queso fresco',   cantidad: 1,  gasto:  2.30 },
      { nombre: 'Zumo naranja',   cantidad: 2,  gasto:  3.10 },
    ],
  },
  año: {
    total: 2134.78,
    masCons: [
      { nombre: 'Leche entera',   cantidad: 87, gasto: 134.85 },
      { nombre: 'Huevos',         cantidad: 72, gasto:  79.20 },
      { nombre: 'Pan de molde',   cantidad: 58, gasto:  69.60 },
    ],
    menosCons: [
      { nombre: 'Salmón ahumado', cantidad: 3,  gasto:  16.80 },
      { nombre: 'Mantequilla',    cantidad: 4,  gasto:   9.60 },
      { nombre: 'Cerveza',        cantidad: 6,  gasto:  12.00 },
    ],
  },
};
// ──────────────────────────────────────────────────────────────────────────

function fmt(n) {
  return n.toLocaleString('es-ES', { style: 'currency', currency: 'EUR' });
}

export default function ExpensesPage() {
  const { user } = useAuth();
  const isPro = user?.isPro ?? false;

  const [navOpen,  setNavOpen]  = useState(false);
  const [periodo,  setPeriodo]  = useState('mes'); // 'mes' | 'año'


  const stats    = MOCK_STATS[periodo];
  const maxMas   = Math.max(...stats.masCons.map(p => p.cantidad));
  const maxMenos = Math.max(...stats.menosCons.map(p => p.cantidad));

  return (
    <div className="expenses">

      {/* ── Header mobile ── */}
      <MobilePageHeader title="Mis Gastos" navOpen={navOpen} setNavOpen={setNavOpen} />

      {/* ── Cuerpo ── */}
      <div className="expenses__body">
        <AppNav isOpen={navOpen} onClose={() => setNavOpen(false)} />

        <div className="expenses__content">

          {/* ── Header desktop ── */}
          <header className="expenses__header">
            <div className="expenses__header-title">
              <Wallet size={28} strokeWidth={1.5} className="expenses__header-icon" />
              <h1>Mis Gastos</h1>
            </div>

            {/* Selector de periodo */}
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

          {/* ── Área scrolleable ── */}
          <div className="expenses__scroll">
            <div className="expenses__inner">
            <div className="expenses__grid">

              {/* ── Tarjeta total ── */}
              <div className="expense-card expense-card--total">
                <div className="expense-card__total-info">
                  <p className="expense-card__total-label">
                    Gasto total {periodo === 'mes' ? 'este mes' : 'este año'}
                  </p>
                  <p className="expense-card__total-sub">en alimentación</p>
                </div>
                <p className="expense-card__total-amount">{fmt(stats.total)}</p>
              </div>

              {/* ── Más consumidos ── */}
              <div className="expense-card">
                <div className="expense-card__header">
                  <TrendingUp size={15} strokeWidth={1.5} className="expense-card__icon expense-card__icon--up" />
                  <span className="expense-card__title">Más consumidos</span>
                </div>
                <ul className="expense-card__list">
                  {stats.masCons.map((p, i) => (
                    <li key={p.nombre} className="expense-bar">
                      <div className="expense-bar__meta">
                        <span className="expense-bar__rank">#{i + 1}</span>
                        <span className="expense-bar__nombre">{p.nombre}</span>
                        <span className="expense-bar__qty">{p.cantidad} uds · {fmt(p.gasto)}</span>
                      </div>
                      <div className="expense-bar__track">
                        <div
                          className="expense-bar__fill expense-bar__fill--up"
                          style={{ width: `${(p.cantidad / maxMas) * 100}%` }}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              {/* ── Menos consumidos ── */}
              <div className="expense-card">
                <div className="expense-card__header">
                  <TrendingDown size={15} strokeWidth={1.5} className="expense-card__icon expense-card__icon--down" />
                  <span className="expense-card__title">Menos consumidos</span>
                </div>
                <ul className="expense-card__list">
                  {stats.menosCons.map((p, i) => (
                    <li key={p.nombre} className="expense-bar">
                      <div className="expense-bar__meta">
                        <span className="expense-bar__rank">#{i + 1}</span>
                        <span className="expense-bar__nombre">{p.nombre}</span>
                        <span className="expense-bar__qty">{p.cantidad} uds · {fmt(p.gasto)}</span>
                      </div>
                      <div className="expense-bar__track">
                        <div
                          className="expense-bar__fill expense-bar__fill--down"
                          style={{ width: `${(p.cantidad / maxMenos) * 100}%` }}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

            </div>

            {/* ── Resumen ── */}
            <div className="expenses__resumen">
              <p>
                {periodo === 'mes'
                  ? <>Lo que más ha pasado por tu nevera este mes ha sido <strong>{stats.masCons[0].nombre}</strong>, <strong>{stats.masCons[1].nombre}</strong> y <strong>{stats.masCons[2].nombre}</strong>. Por el lado contrario, <strong>{stats.menosCons[0].nombre}</strong>, <strong>{stats.menosCons[1].nombre}</strong> y <strong>{stats.menosCons[2].nombre}</strong> apenas han tenido protagonismo. En total has invertido <strong>{fmt(stats.total)}</strong> en alimentación durante el mes.</>
                  : <>A lo largo del año tu nevera ha girado principalmente en torno a <strong>{stats.masCons[0].nombre}</strong>, <strong>{stats.masCons[1].nombre}</strong> y <strong>{stats.masCons[2].nombre}</strong>. Los que menos han aparecido son <strong>{stats.menosCons[0].nombre}</strong>, <strong>{stats.menosCons[1].nombre}</strong> y <strong>{stats.menosCons[2].nombre}</strong>. Tu gasto anual en alimentación ha sido de <strong>{fmt(stats.total)}</strong>.</>
                }
              </p>
            </div>

            </div>{/* fin gastos__inner */}
            <Footer />
          </div>

        </div>
      </div>
    </div>
  );
}
