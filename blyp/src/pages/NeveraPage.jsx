import { useState, useRef, useEffect } from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  Refrigerator, Plus, Minus, Trash2, ShoppingCart,
  Menu, X, Home, ClipboardList, Wallet, ChefHat, UserCircle, Lock,
  ArrowUp, ArrowDown, ChevronsUpDown,
  ChevronDown, Pencil, Receipt, ScanLine,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import AppNav from '../components/AppNav';
import Footer from '../components/Footer';
import CameraModal from '../components/CameraModal';
import './NeveraPage.css';

// Datos de ejemplo — se sustituirán por llamadas al servidor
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
  const { t } = useTranslation();
  const isPro = user?.isPro ?? false;

  const MOBILE_NAV = [
    { to: '/dashboard', icon: Home,          label: t('appnav.home')     },
    { to: '/nevera',    icon: Refrigerator,  label: t('appnav.fridge')   },
    { to: '/listas',    icon: ClipboardList, label: t('appnav.lists')    },
    { to: '/gastos',    icon: Wallet,        label: t('appnav.expenses'), pro: true },
    { to: '/recetas',   icon: ChefHat,       label: t('appnav.recipes'),  pro: true },
    { to: '/cuenta',    icon: UserCircle,    label: t('appnav.account')  },
  ];

  const [productos, setProductos] = useState(PRODUCTOS_INICIALES);
  const [navOpen, setNavOpen] = useState(false);
  const [sortDir, setSortDir]   = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [addOpen, setAddOpen]         = useState(false);
  const [addNombre, setAddNombre]     = useState('');
  const [addCantidad, setAddCantidad] = useState(1);
  const [addPrecio, setAddPrecio]     = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [cameraMode,   setCameraMode]   = useState(null);
  const [cameraAction, setCameraAction] = useState('add');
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

      {/* Header mobile */}
      <div className={`nevera__mobile-header${navOpen ? ' nevera__mobile-header--nav-open' : ''}`}>
        <Link to="/dashboard" className="nevera__mobile-logo-link">
          <img
            src={isPro ? '/Blyp-Pro-Icon.svg' : '/Blyp-Normal-Icon.svg'}
            alt="Blyp"
            className="nevera__mobile-logo"
          />
        </Link>

        <span className="nevera__mobile-title">{t('nevera.title')}</span>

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
          aria-label={navOpen ? t('nevera.close_nav') : t('nevera.open_nav')}
        >
          {navOpen ? <X size={20} strokeWidth={1.5} /> : <Menu size={20} strokeWidth={1.5} />}
        </button>
      </div>

      {/* Cuerpo */}
      <div className="nevera__body">
        <AppNav isOpen={navOpen} onClose={() => setNavOpen(false)} />

        <div className="nevera__content">

          {/* Header desktop */}
          <header className="nevera__header">
            <div className="nevera__header-title">
              <Refrigerator size={28} strokeWidth={1.5} className="nevera__header-icon" />
              <h1>{t('nevera.title')}</h1>
            </div>
            <div className="nevera__stats">
              <span className="nevera__stat">{t('nevera.products_count_other', { count: productos.length })}</span>
            </div>
          </header>

          {/* Lista */}
          <section className="nevera__list">
            <div className="nevera__list-top">
              <h2 className="nevera__section-title">{t('nevera.all_products')}</h2>
              <div className="nevera__list-actions">
                {editMode && (
                  <div className="nevera__sort">
                    <span className="nevera__sort-label">{t('nevera.sort_label')}</span>
                    <button
                      className={`nevera__sort-btn${sortDir ? ' nevera__sort-btn--active' : ''}`}
                      onClick={toggleSort}
                    >
                      {t('nevera.sort_qty')}
                      <SortIcon size={11} strokeWidth={2} />
                    </button>
                  </div>
                )}
                <button
                  className={`nevera__edit-btn${editMode ? ' nevera__edit-btn--active' : ''}`}
                  onClick={() => { setEditMode(v => !v); setAddOpen(false); setDropdownOpen(false); }}
                >
                  {editMode ? t('nevera.done') : t('nevera.modify')}
                </button>
              </div>
            </div>

            {/* Barra añadir / eliminar (solo en modo edición) */}
            {editMode && (
              <div className="nevera__add-bar">
                {addOpen ? (
                  <>
                    <input
                      className="nevera__add-input"
                      type="text"
                      placeholder={t('nevera.product_placeholder')}
                      value={addNombre}
                      onChange={e => setAddNombre(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleAñadir()}
                      autoFocus
                    />
                    <div className="nevera__add-qty">
                      <button className="producto__btn producto__btn--qty" onClick={() => setAddCantidad(v => Math.max(1, v - 1))}><Minus size={14} strokeWidth={2.5} /></button>
                      <span className="nevera__add-qty-val">{addCantidad} {addCantidad === 1 ? t('nevera.unit_singular') : t('nevera.unit_plural')}</span>
                      <button className="producto__btn producto__btn--qty" onClick={() => setAddCantidad(v => v + 1)}><Plus size={14} strokeWidth={2.5} /></button>
                    </div>
                    <input
                      className="nevera__add-price"
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder={t('nevera.price_placeholder')}
                      value={addPrecio}
                      onChange={e => setAddPrecio(e.target.value)}
                    />
                    <button className="nevera__add-submit" onClick={handleAñadir}>{t('nevera.submit_add')}</button>
                    <button className="nevera__add-cancel" onClick={() => { setAddOpen(false); setAddNombre(''); setAddCantidad(1); setAddPrecio(''); }} aria-label={t('nevera.cancel')}>
                      <X size={16} strokeWidth={2} />
                    </button>
                  </>
                ) : delOpen ? (
                  <>
                    <input
                      className="nevera__add-input"
                      type="text"
                      placeholder={t('nevera.product_placeholder')}
                      value={delNombre}
                      onChange={e => setDelNombre(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleEliminarManual()}
                      autoFocus
                    />
                    <div className="nevera__add-qty">
                      <button className="producto__btn producto__btn--qty" onClick={() => setDelCantidad(v => Math.max(1, v - 1))}><Minus size={14} strokeWidth={2.5} /></button>
                      <span className="nevera__add-qty-val">{delCantidad} {delCantidad === 1 ? t('nevera.unit_singular') : t('nevera.unit_plural')}</span>
                      <button className="producto__btn producto__btn--qty" onClick={() => setDelCantidad(v => v + 1)}><Plus size={14} strokeWidth={2.5} /></button>
                    </div>
                    <button className="nevera__add-submit nevera__add-submit--del" onClick={handleEliminarManual}>{t('nevera.submit_remove')}</button>
                    <button className="nevera__add-cancel" onClick={() => { setDelOpen(false); setDelNombre(''); setDelCantidad(1); }} aria-label={t('nevera.cancel')}>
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
                        {t('nevera.add')}
                        <ChevronDown size={13} strokeWidth={2} className={`nevera__add-chevron${dropdownOpen ? ' nevera__add-chevron--open' : ''}`} />
                      </button>
                      {dropdownOpen && (
                        <ul className="nevera__add-menu">
                          <li>
                            <button className="nevera__add-menu-item" onClick={() => { setDropdownOpen(false); setAddOpen(true); }}>
                              <Pencil size={14} strokeWidth={1.5} />
                              {t('nevera.manual')}
                            </button>
                          </li>
                          <li>
                            <button className="nevera__add-menu-item" onClick={() => { setDropdownOpen(false); setCameraAction('add'); setCameraMode('ticket'); }}>
                              <Receipt size={14} strokeWidth={1.5} />
                              {t('nevera.ticket')}
                            </button>
                          </li>
                          <li>
                            <button className="nevera__add-menu-item" onClick={() => { setDropdownOpen(false); setCameraAction('add'); setCameraMode('barcode'); }}>
                              <ScanLine size={14} strokeWidth={1.5} />
                              {t('nevera.barcode')}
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
                        {t('nevera.remove')}
                        <ChevronDown size={13} strokeWidth={2} className={`nevera__add-chevron${delDropdownOpen ? ' nevera__add-chevron--open' : ''}`} />
                      </button>
                      {delDropdownOpen && (
                        <ul className="nevera__add-menu nevera__add-menu--del">
                          <li>
                            <button className="nevera__add-menu-item" onClick={() => { setDelDropdownOpen(false); setDelOpen(true); }}>
                              <Pencil size={14} strokeWidth={1.5} />
                              {t('nevera.manual')}
                            </button>
                          </li>
                          <li>
                            <button className="nevera__add-menu-item" onClick={() => { setDelDropdownOpen(false); setCameraAction('remove'); setCameraMode('ticket'); }}>
                              <Receipt size={14} strokeWidth={1.5} />
                              {t('nevera.ticket')}
                            </button>
                          </li>
                          <li>
                            <button className="nevera__add-menu-item" onClick={() => { setDelDropdownOpen(false); setCameraAction('remove'); setCameraMode('barcode'); }}>
                              <ScanLine size={14} strokeWidth={1.5} />
                              {t('nevera.barcode')}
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
                  <th className="nevera__th nevera__th--nombre">{t('nevera.product_header')}</th>
                  <th className="nevera__th nevera__th--qty">{t('nevera.qty_header')}</th>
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
                            aria-label={t('nevera.subtract_label')}
                          >
                            <Minus size={14} strokeWidth={2.5} />
                          </button>
                          <span className="producto__qty-val">{producto.cantidad}</span>
                          <button
                            className="producto__btn producto__btn--qty"
                            onClick={() => sumar(producto.id)}
                            aria-label={t('nevera.add_label')}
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
                            aria-label={t('nevera.add_to_list')}
                            title={t('nevera.add_to_list_title')}
                          >
                            <ShoppingCart size={16} strokeWidth={1.5} />
                          </button>
                          <button
                            className="producto__btn producto__btn--delete"
                            onClick={() => eliminar(producto.id)}
                            aria-label={t('nevera.delete_product')}
                            title={t('nevera.delete_title')}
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
