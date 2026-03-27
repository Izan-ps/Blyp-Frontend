import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  Refrigerator, Plus, Minus, Trash2, ShoppingCart, AlertTriangle,
  Menu, X, Home, ClipboardList, Wallet, ChefHat, UserCircle, Lock,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AppNav from '../components/AppNav';
import Footer from '../components/Footer';
import './NeveraPage.css';

const MOBILE_NAV = [
  { to: '/dashboard', icon: Home, label: 'Inicio'   },
  { to: '/nevera',    icon: Refrigerator,    label: 'Nevera'   },
  { to: '/listas',    icon: ClipboardList,   label: 'Listas'   },
  { to: '/gastos',    icon: Wallet,          label: 'Gastos',  pro: true },
  { to: '/recetas',   icon: ChefHat,         label: 'Recetas', pro: true },
  { to: '/cuenta',    icon: UserCircle,      label: 'Cuenta'   },
];

// ── Datos de ejemplo — se sustituirán por llamadas al servidor ──
const PRODUCTOS_INICIALES = [
  { id: 1,  nombre: 'Leche entera',     cantidad: 2,  unidad: 'ud', caducidad: '2026-03-28', categoria: 'Lácteos'  },
  { id: 2,  nombre: 'Yogur natural',    cantidad: 4,  unidad: 'ud', caducidad: '2026-03-29', categoria: 'Lácteos'  },
  { id: 3,  nombre: 'Queso fresco',     cantidad: 1,  unidad: 'ud', caducidad: '2026-03-27', categoria: 'Lácteos'  },
  { id: 4,  nombre: 'Huevos',           cantidad: 6,  unidad: 'ud', caducidad: '2026-04-05', categoria: 'Huevos'   },
  { id: 5,  nombre: 'Pechuga de pollo', cantidad: 2,  unidad: 'ud', caducidad: '2026-03-30', categoria: 'Carne'    },
  { id: 6,  nombre: 'Salmón ahumado',   cantidad: 2,  unidad: 'ud', caducidad: '2026-03-29', categoria: 'Pescado'  },
  { id: 7,  nombre: 'Lechuga romana',   cantidad: 1,  unidad: 'ud', caducidad: '2026-04-02', categoria: 'Verduras' },
  { id: 8,  nombre: 'Tomates cherry',   cantidad: 12, unidad: 'ud', caducidad: '2026-04-04', categoria: 'Verduras' },
  { id: 9,  nombre: 'Zanahoria',        cantidad: 3,  unidad: 'ud', caducidad: '2026-04-10', categoria: 'Verduras' },
  { id: 10, nombre: 'Mantequilla',      cantidad: 1,  unidad: 'ud', caducidad: '2026-04-15', categoria: 'Lácteos'  },
  { id: 11, nombre: 'Zumo de naranja',  cantidad: 2,  unidad: 'ud', caducidad: '2026-04-01', categoria: 'Bebidas'  },
  { id: 12, nombre: 'Cerveza',          cantidad: 6,  unidad: 'ud', caducidad: '2026-06-01', categoria: 'Bebidas'  },
];

const DIAS_PRONTO = 3;

function diasRestantes(fechaStr) {
  const hoy  = new Date(); hoy.setHours(0, 0, 0, 0);
  const cad  = new Date(fechaStr);
  return Math.ceil((cad - hoy) / (1000 * 60 * 60 * 24));
}

function badgeCaducidad(dias) {
  if (dias < 0)  return { texto: 'Caducado',    clase: 'badge--red'    };
  if (dias === 0) return { texto: 'Hoy',         clase: 'badge--red'    };
  if (dias === 1) return { texto: '1 día',       clase: 'badge--orange' };
  if (dias <= 3)  return { texto: `${dias} días`, clase: 'badge--amber' };
  return null;
}

export default function NeveraPage() {
  const { user } = useAuth();
  const isPro  = user?.isPro ?? false;

  const [productos, setProductos] = useState(PRODUCTOS_INICIALES);
  const [navOpen, setNavOpen] = useState(false);

  const caducando = productos
    .filter(p => diasRestantes(p.caducidad) <= DIAS_PRONTO)
    .sort((a, b) => diasRestantes(a.caducidad) - diasRestantes(b.caducidad));

  function sumar(id) {
    setProductos(prev => prev.map(p => p.id === id ? { ...p, cantidad: p.cantidad + 1 } : p));
  }

  function restar(id) {
    setProductos(prev => prev.map(p => p.id === id && p.cantidad > 0 ? { ...p, cantidad: p.cantidad - 1 } : p));
  }

  function eliminar(id) {
    setProductos(prev => prev.filter(p => p.id !== id));
  }

  function añadirALista(producto) {
    // Placeholder — conectar con el servidor
    console.log('Añadir a lista:', producto.nombre);
  }

  return (
    <div className="nevera">

      {/* ── Header mobile ── */}
      <div className="nevera__mobile-header">
        <img
          src={isPro ? '/Blyp-Pro-Icon.svg' : '/Blyp-Normal-Icon.svg'}
          alt="Blyp"
          className="nevera__mobile-logo"
        />

        <span className="nevera__mobile-title">Mi Nevera</span>

        <nav className={`nevera__mobile-nav ${navOpen ? 'nevera__mobile-nav--open' : ''}`}>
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
          className="nevera__mobile-hamburger"
          onClick={() => setNavOpen(v => !v)}
          aria-label={navOpen ? 'Cerrar navegación' : 'Abrir navegación'}
        >
          {navOpen ? <X size={20} strokeWidth={1.5} /> : <Menu size={20} strokeWidth={1.5} />}
        </button>
      </div>

      {/* ── Cuerpo ── */}
      <div className="nevera__body">
        <AppNav isOpen={navOpen} onClose={() => setNavOpen(false)} />

        <div className="nevera__content">

          {/* Header desktop */}
          <header className="nevera__header">
            <div className="nevera__header-title">
              <Refrigerator size={28} strokeWidth={1.5} className="nevera__header-icon" />
              <h1>Mi Nevera</h1>
            </div>
            <div className="nevera__stats">
              <span className="nevera__stat">{productos.length} productos</span>
              {caducando.length > 0 && (
                <span className="nevera__stat nevera__stat--warn">
                  <AlertTriangle size={14} strokeWidth={2} />
                  {caducando.length} caducan pronto
                </span>
              )}
            </div>
          </header>

          {/* Contenido dividido */}
          <div className="nevera__split">

            {/* ── Lista completa ── */}
            <section className="nevera__list">
              <h2 className="nevera__section-title">Todos los productos</h2>
              <ul className="nevera__products">
                {productos.map(producto => {
                  const dias  = diasRestantes(producto.caducidad);
                  const badge = badgeCaducidad(dias);
                  return (
                    <li key={producto.id} className="producto">
                      <div className="producto__info">
                        <span className="producto__nombre">{producto.nombre}</span>
                        <span className="producto__categoria">{producto.categoria}</span>
                        {badge && (
                          <span className={`badge ${badge.clase}`}>{badge.texto}</span>
                        )}
                      </div>

                      <div className="producto__acciones">
                        <div className="producto__cantidad">
                          <button
                            className="producto__btn producto__btn--qty"
                            onClick={() => restar(producto.id)}
                            aria-label="Restar uno"
                          >
                            <Minus size={14} strokeWidth={2.5} />
                          </button>
                          <span className="producto__qty-val">
                            {producto.cantidad} <span className="producto__unidad">{producto.unidad}</span>
                          </span>
                          <button
                            className="producto__btn producto__btn--qty"
                            onClick={() => sumar(producto.id)}
                            aria-label="Sumar uno"
                          >
                            <Plus size={14} strokeWidth={2.5} />
                          </button>
                        </div>

                        <button
                          className="producto__btn producto__btn--cart"
                          onClick={() => añadirALista(producto)}
                          aria-label="Añadir a lista de la compra"
                          title="Añadir a lista"
                        >
                          <ShoppingCart size={16} strokeWidth={1.5} />
                        </button>
                        <button
                          className="producto__btn producto__btn--delete"
                          onClick={() => eliminar(producto.id)}
                          aria-label="Eliminar producto"
                          title="Eliminar"
                        >
                          <Trash2 size={16} strokeWidth={1.5} />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>

            {/* ── Caducan pronto ── */}
            <aside className="nevera__expiring">
              <h2 className="nevera__section-title">
                <AlertTriangle size={16} strokeWidth={2} />
                Caducan pronto
              </h2>
              {caducando.length === 0 ? (
                <p className="nevera__expiring-empty">Todo en orden</p>
              ) : (
                <ul className="nevera__expiring-list">
                  {caducando.map(p => {
                    const dias  = diasRestantes(p.caducidad);
                    const badge = badgeCaducidad(dias);
                    return (
                      <li key={p.id} className="expiring-item">
                        <span className="expiring-item__nombre">{p.nombre}</span>
                        {badge && (
                          <span className={`badge ${badge.clase}`}>{badge.texto}</span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </aside>

          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
