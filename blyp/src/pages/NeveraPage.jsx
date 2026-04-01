import { useState, useRef, useEffect } from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  Refrigerator, Plus, Minus, Trash2, ShoppingCart,
  Menu, X, Home, ClipboardList, Wallet, ChefHat, UserCircle, Lock,
  ArrowUp, ArrowDown, ChevronsUpDown,
  ChevronDown, Pencil, Receipt, ScanLine,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AppNav from '../components/AppNav';
import Footer from '../components/Footer';
import CameraModal from '../components/CameraModal';
import './NeveraPage.css';

const MOBILE_NAV = [
  { to: '/dashboard', icon: Home,          label: 'Inicio'   },
  { to: '/nevera',    icon: Refrigerator,  label: 'Nevera'   },
  { to: '/listas',    icon: ClipboardList, label: 'Listas'   },
  { to: '/gastos',    icon: Wallet,        label: 'Gastos',  pro: true },
  { to: '/recetas',   icon: ChefHat,       label: 'Recetas', pro: true },
  { to: '/cuenta',    icon: UserCircle,    label: 'Cuenta'   },
];

// ── Datos de ejemplo — se sustituirán por llamadas al servidor ──
const PRODUCTOS_INICIALES = [
  { id: 1,  nombre: 'Leche entera',     cantidad: 2,  caducidad: '2026-03-28', categoria: 'Lácteos'  },
  { id: 2,  nombre: 'Yogur natural',    cantidad: 4,  caducidad: '2026-03-29', categoria: 'Lácteos'  },
  { id: 3,  nombre: 'Queso fresco',     cantidad: 1,  caducidad: '2026-03-27', categoria: 'Lácteos'  },
  { id: 4,  nombre: 'Huevos',           cantidad: 6,  caducidad: '2026-04-05', categoria: 'Huevos'   },
  { id: 5,  nombre: 'Pechuga de pollo', cantidad: 2,  caducidad: '2026-03-30', categoria: 'Carne'    },
  { id: 6,  nombre: 'Salmón ahumado',   cantidad: 2,  caducidad: '2026-03-29', categoria: 'Pescado'  },
  { id: 7,  nombre: 'Lechuga romana',   cantidad: 1,  caducidad: '2026-04-02', categoria: 'Verduras' },
  { id: 8,  nombre: 'Tomates cherry',   cantidad: 12, caducidad: '2026-04-04', categoria: 'Verduras' },
  { id: 9,  nombre: 'Zanahoria',        cantidad: 3,  caducidad: '2026-04-10', categoria: 'Verduras' },
  { id: 10, nombre: 'Mantequilla',      cantidad: 1,  caducidad: '2026-04-15', categoria: 'Lácteos'  },
  { id: 11, nombre: 'Zumo de naranja',  cantidad: 2,  caducidad: '2026-04-01', categoria: 'Bebidas'  },
  { id: 12, nombre: 'Cerveza',          cantidad: 6,  caducidad: '2026-06-01', categoria: 'Bebidas'  },
];

export default function NeveraPage() {
  const { user } = useAuth();
  const isPro = user?.isPro ?? false;

  const [productos, setProductos] = useState(PRODUCTOS_INICIALES);
  const [navOpen, setNavOpen] = useState(false);
  const [sortDir, setSortDir]   = useState(null);     // null | 'asc' | 'desc'
  const [editMode, setEditMode] = useState(false);
  const [addOpen, setAddOpen]         = useState(false);
  const [addNombre, setAddNombre]     = useState('');
  const [addCantidad, setAddCantidad] = useState(1);
  const [addPrecio, setAddPrecio]     = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [cameraMode,   setCameraMode]   = useState(null); // null | 'ticket' | 'barcode'
  const [cameraAction, setCameraAction] = useState('add'); // 'add' | 'remove'
  const [delDropdownOpen, setDelDropdownOpen] = useState(false);
  const [delOpen,    setDelOpen]    = useState(false);
  const [delNombre,  setDelNombre]  = useState('');
  const [delCantidad, setDelCantidad] = useState(1);
  const dropdownRef    = useRef(null);
  const delDropdownRef = useRef(null);

  useEffect(() => {
    function handleOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
      if (delDropdownRef.current && !delDropdownRef.current.contains(e.target)) {
        setDelDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  function handleAñadir() {
    if (!addNombre.trim()) return;
    setProductos(prev => [
      ...prev,
      { id: Date.now(), nombre: addNombre.trim(), cantidad: addCantidad, precio: parseFloat(addPrecio) || 0, caducidad: '', categoria: '' },
    ]);
    setAddNombre('');
    setAddCantidad(1);
    setAddPrecio('');
    setAddOpen(false);
  }

  function toggleSort() {
    setSortDir(prev => prev === null ? 'asc' : prev === 'asc' ? 'desc' : null);
  }

  const sortedProductos = sortDir
    ? [...productos].sort((a, b) => sortDir === 'asc' ? a.cantidad - b.cantidad : b.cantidad - a.cantidad)
    : productos;

  function sumar(id) {
    setProductos(prev => prev.map(p => p.id === id ? { ...p, cantidad: p.cantidad + 1 } : p));
  }

  function restar(id) {
    setProductos(prev => prev.map(p => p.id === id && p.cantidad > 0 ? { ...p, cantidad: p.cantidad - 1 } : p));
  }

  function eliminar(id) {
    setProductos(prev => prev.filter(p => p.id !== id));
  }

  function eliminarLote(products) {
    setProductos(prev => {
      let updated = [...prev];
      products.forEach(({ nombre, cantidad }) => {
        const idx = updated.findIndex(p => p.nombre.toLowerCase() === nombre.toLowerCase());
        if (idx !== -1) {
          updated[idx] = { ...updated[idx], cantidad: updated[idx].cantidad - cantidad };
        }
      });
      return updated.filter(p => p.cantidad > 0);
    });
  }

  function handleEliminarManual() {
    if (!delNombre.trim()) return;
    eliminarLote([{ nombre: delNombre.trim(), cantidad: delCantidad }]);
    setDelNombre('');
    setDelCantidad(1);
    setDelOpen(false);
  }

  function añadirALista(producto) {
    console.log('Añadir a lista:', producto.nombre);
  }

  function añadirLote(products) {
    setProductos(prev => [
      ...prev,
      ...products.map(p => ({
        id: Date.now() + Math.random(),
        nombre: p.nombre,
        cantidad: p.cantidad,
        caducidad: '',
        categoria: '',
      })),
    ]);
  }

  const SortIcon = sortDir === 'asc' ? ArrowUp : sortDir === 'desc' ? ArrowDown : ChevronsUpDown;

  return (
    <div className="nevera">
      {cameraMode && (
        <CameraModal
          mode={cameraMode}
          action={cameraAction}
          onClose={() => setCameraMode(null)}
          onAddProducts={cameraAction === 'remove' ? eliminarLote : añadirLote}
        />
      )}

      {/* ── Header mobile ── */}
      <div className={`nevera__mobile-header${navOpen ? ' nevera__mobile-header--nav-open' : ''}`}>
        <Link to="/dashboard" className="nevera__mobile-logo-link">
          <img
            src={isPro ? '/Blyp-Pro-Icon.svg' : '/Blyp-Normal-Icon.svg'}
            alt="Blyp"
            className="nevera__mobile-logo"
          />
        </Link>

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
            </div>
          </header>

          {/* ── Lista ── */}
          <section className="nevera__list">
            <div className="nevera__list-top">
              <h2 className="nevera__section-title">Todos los productos</h2>
              <div className="nevera__list-actions">
                {editMode && (
                  <div className="nevera__sort">
                    <span className="nevera__sort-label">Ordenar:</span>
                    <button
                      className={`nevera__sort-btn${sortDir ? ' nevera__sort-btn--active' : ''}`}
                      onClick={toggleSort}
                    >
                      Uds.
                      <SortIcon size={11} strokeWidth={2} />
                    </button>
                  </div>
                )}
                <button
                  className={`nevera__edit-btn${editMode ? ' nevera__edit-btn--active' : ''}`}
                  onClick={() => { setEditMode(v => !v); setAddOpen(false); setDropdownOpen(false); }}
                >
                  {editMode ? 'Listo' : 'Modificar'}
                </button>
              </div>
            </div>

            {/* ── Barra añadir / eliminar (solo en modo edición) ── */}
            {editMode && (
              <div className="nevera__add-bar">
                {addOpen ? (
                  <>
                    <input
                      className="nevera__add-input"
                      type="text"
                      placeholder="Nombre del producto"
                      value={addNombre}
                      onChange={e => setAddNombre(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleAñadir()}
                      autoFocus
                    />
                    <div className="nevera__add-qty">
                      <button className="producto__btn producto__btn--qty" onClick={() => setAddCantidad(v => Math.max(1, v - 1))}><Minus size={14} strokeWidth={2.5} /></button>
                      <span className="nevera__add-qty-val">{addCantidad} {addCantidad === 1 ? 'ud' : 'uds'}</span>
                      <button className="producto__btn producto__btn--qty" onClick={() => setAddCantidad(v => v + 1)}><Plus size={14} strokeWidth={2.5} /></button>
                    </div>
                    <input
                      className="nevera__add-price"
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="€/ud"
                      value={addPrecio}
                      onChange={e => setAddPrecio(e.target.value)}
                    />
                    <button className="nevera__add-submit" onClick={handleAñadir}>Añadir</button>
                    <button className="nevera__add-cancel" onClick={() => { setAddOpen(false); setAddNombre(''); setAddCantidad(1); setAddPrecio(''); }} aria-label="Cancelar">
                      <X size={16} strokeWidth={2} />
                    </button>
                  </>
                ) : delOpen ? (
                  <>
                    <input
                      className="nevera__add-input"
                      type="text"
                      placeholder="Nombre del producto"
                      value={delNombre}
                      onChange={e => setDelNombre(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleEliminarManual()}
                      autoFocus
                    />
                    <div className="nevera__add-qty">
                      <button className="producto__btn producto__btn--qty" onClick={() => setDelCantidad(v => Math.max(1, v - 1))}><Minus size={14} strokeWidth={2.5} /></button>
                      <span className="nevera__add-qty-val">{delCantidad} {delCantidad === 1 ? 'ud' : 'uds'}</span>
                      <button className="producto__btn producto__btn--qty" onClick={() => setDelCantidad(v => v + 1)}><Plus size={14} strokeWidth={2.5} /></button>
                    </div>
                    <button className="nevera__add-submit nevera__add-submit--del" onClick={handleEliminarManual}>Eliminar</button>
                    <button className="nevera__add-cancel" onClick={() => { setDelOpen(false); setDelNombre(''); setDelCantidad(1); }} aria-label="Cancelar">
                      <X size={16} strokeWidth={2} />
                    </button>
                  </>
                ) : (
                  <div className="nevera__bar-actions">
                    <div className="nevera__add-dropdown" ref={dropdownRef}>
                      <button
                        className={`nevera__add-open${dropdownOpen ? ' nevera__add-open--active' : ''}`}
                        onClick={() => setDropdownOpen(v => !v)}
                      >
                        <Plus size={14} strokeWidth={2.5} />
                        Añadir
                        <ChevronDown size={13} strokeWidth={2} className={`nevera__add-chevron${dropdownOpen ? ' nevera__add-chevron--open' : ''}`} />
                      </button>
                      {dropdownOpen && (
                        <ul className="nevera__add-menu">
                          <li>
                            <button className="nevera__add-menu-item" onClick={() => { setDropdownOpen(false); setAddOpen(true); }}>
                              <Pencil size={14} strokeWidth={1.5} />
                              Manual
                            </button>
                          </li>
                          <li>
                            <button className="nevera__add-menu-item" onClick={() => { setDropdownOpen(false); setCameraAction('add'); setCameraMode('ticket'); }}>
                              <Receipt size={14} strokeWidth={1.5} />
                              Ticket
                            </button>
                          </li>
                          <li>
                            <button className="nevera__add-menu-item" onClick={() => { setDropdownOpen(false); setCameraAction('add'); setCameraMode('barcode'); }}>
                              <ScanLine size={14} strokeWidth={1.5} />
                              Cod. Barras
                            </button>
                          </li>
                        </ul>
                      )}
                    </div>

                    <div className="nevera__add-dropdown" ref={delDropdownRef}>
                      <button
                        className={`nevera__add-open nevera__add-open--del${delDropdownOpen ? ' nevera__add-open--active' : ''}`}
                        onClick={() => setDelDropdownOpen(v => !v)}
                      >
                        <Minus size={14} strokeWidth={2.5} />
                        Eliminar
                        <ChevronDown size={13} strokeWidth={2} className={`nevera__add-chevron${delDropdownOpen ? ' nevera__add-chevron--open' : ''}`} />
                      </button>
                      {delDropdownOpen && (
                        <ul className="nevera__add-menu nevera__add-menu--del">
                          <li>
                            <button className="nevera__add-menu-item" onClick={() => { setDelDropdownOpen(false); setDelOpen(true); }}>
                              <Pencil size={14} strokeWidth={1.5} />
                              Manual
                            </button>
                          </li>
                          <li>
                            <button className="nevera__add-menu-item" onClick={() => { setDelDropdownOpen(false); setCameraAction('remove'); setCameraMode('ticket'); }}>
                              <Receipt size={14} strokeWidth={1.5} />
                              Ticket
                            </button>
                          </li>
                          <li>
                            <button className="nevera__add-menu-item" onClick={() => { setDelDropdownOpen(false); setCameraAction('remove'); setCameraMode('barcode'); }}>
                              <ScanLine size={14} strokeWidth={1.5} />
                              Cod. Barras
                            </button>
                          </li>
                        </ul>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            <table className="nevera__table">
              <thead>
                <tr>
                  <th className="nevera__th nevera__th--nombre">Producto</th>
                  <th className="nevera__th nevera__th--qty">ud</th>
                  {editMode && <th className="nevera__th nevera__th--btns" />}
                </tr>
              </thead>
              <tbody>
                {sortedProductos.map(producto => (
                  <tr key={producto.id} className="producto">
                    <td className="producto__info">
                      <span className="producto__nombre">{producto.nombre}</span>
                      <span className="producto__categoria">{producto.categoria}</span>
                    </td>
                    <td className="producto__cantidad-cell">
                      {editMode ? (
                        <div className="producto__cantidad">
                          <button
                            className="producto__btn producto__btn--qty"
                            onClick={() => restar(producto.id)}
                            aria-label="Restar uno"
                          >
                            <Minus size={14} strokeWidth={2.5} />
                          </button>
                          <span className="producto__qty-val">{producto.cantidad}</span>
                          <button
                            className="producto__btn producto__btn--qty"
                            onClick={() => sumar(producto.id)}
                            aria-label="Sumar uno"
                          >
                            <Plus size={14} strokeWidth={2.5} />
                          </button>
                        </div>
                      ) : (
                        <span className="producto__qty-readonly">{producto.cantidad}</span>
                      )}
                    </td>
                    {editMode && (
                      <td className="producto__acciones-cell">
                        <div className="producto__acciones">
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
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
          <Footer />
        </div>
      </div>
    </div>
  );
}
