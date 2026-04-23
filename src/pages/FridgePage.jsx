import { useState, useRef, useEffect } from 'react';
import {
  Refrigerator, Plus, Minus, Trash2,
  ArrowUp, ArrowDown, ChevronsUpDown,
  ChevronDown, Pencil, Receipt, ScanLine, X,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import AppNav from '../components/AppNav';
import MobilePageHeader from '../components/MobilePageHeader';
import Footer from '../components/Footer';
import CameraModal from '../components/CameraModal';
import './FridgePage.css';

// Datos de ejemplo — se sustituirán por llamadas al servidor
const PRODUCTOS_INICIALES = [
  { id: 1,  nombre: 'Leche entera',     cantidad: 2,  categoria: 'Lácteos'  },
  { id: 2,  nombre: 'Yogur natural',    cantidad: 4,  categoria: 'Lácteos'  },
  { id: 3,  nombre: 'Queso fresco',     cantidad: 1,  categoria: 'Lácteos'  },
  { id: 4,  nombre: 'Huevos',           cantidad: 6,  categoria: 'Huevos'   },
  { id: 5,  nombre: 'Pechuga de pollo', cantidad: 2,  categoria: 'Carne'    },
  { id: 6,  nombre: 'Salmón ahumado',   cantidad: 2,  categoria: 'Pescado'  },
  { id: 7,  nombre: 'Lechuga romana',   cantidad: 1,  categoria: 'Verduras' },
  { id: 8,  nombre: 'Tomates cherry',   cantidad: 12, categoria: 'Verduras' },
  { id: 9,  nombre: 'Zanahoria',        cantidad: 3,  categoria: 'Verduras' },
  { id: 10, nombre: 'Mantequilla',      cantidad: 1,  categoria: 'Lácteos'  },
  { id: 11, nombre: 'Zumo de naranja',  cantidad: 2,  categoria: 'Bebidas'  },
  { id: 12, nombre: 'Cerveza',          cantidad: 6,  categoria: 'Bebidas'  },
];

export default function FridgePage() {
  const { t } = useTranslation();
  const [productos, setProductos] = useState(PRODUCTOS_INICIALES);
  const [navOpen, setNavOpen] = useState(false);
  const [sortDir, setSortDir]   = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [addOpen, setAddOpen]         = useState(false);
  const [addNombre, setAddNombre]     = useState('');
  const [addCantidad, setAddCantidad] = useState(1);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [cameraMode,   setCameraMode]   = useState(null);
  const [cameraAction, setCameraAction] = useState('add');
  const [addedToListId, setAddedToListId] = useState(null);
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
      { id: crypto.randomUUID(), nombre: addNombre.trim(), cantidad: addCantidad, categoria: '' },
    ]);
    setAddNombre('');
    setAddCantidad(1);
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
    try {
      const current = JSON.parse(localStorage.getItem('blyp_pending_list') ?? '[]');
      const idx = current.findIndex(i => i.nombre.toLowerCase() === producto.nombre.toLowerCase());
      if (idx !== -1) {
        current[idx].cantidad += 1;
      } else {
        current.push({ nombre: producto.nombre, cantidad: 1 });
      }
      localStorage.setItem('blyp_pending_list', JSON.stringify(current));
    } catch (_) {}

    setAddedToListId(producto.id);
    setTimeout(() => setAddedToListId(prev => prev === producto.id ? null : prev), 1200);
  }

  function añadirLote(products) {
    setProductos(prev => [
      ...prev,
      ...products.map(p => ({
        id: crypto.randomUUID(),
        nombre: p.nombre,
        cantidad: p.cantidad,
        categoria: '',
      })),
    ]);
  }

  const SortIcon = sortDir === 'asc' ? ArrowUp : sortDir === 'desc' ? ArrowDown : ChevronsUpDown;

  return (
    <div className="fridge">
      {cameraMode && (
        <CameraModal
          mode={cameraMode}
          action={cameraAction}
          onClose={() => setCameraMode(null)}
          onAddProducts={cameraAction === 'remove' ? eliminarLote : añadirLote}
        />
      )}

      {/* Header mobile */}
      <MobilePageHeader title={t('nevera.title')} navOpen={navOpen} setNavOpen={setNavOpen} />

      {/* Cuerpo */}
      <div className="fridge__body">
        <AppNav isOpen={navOpen} onClose={() => setNavOpen(false)} />

        <div className="fridge__content">

          {/* Header desktop */}
          <header className="fridge__header">
            <div className="fridge__header-title">
              <Refrigerator size={28} strokeWidth={1.5} className="fridge__header-icon" />
              <h1>{t('nevera.title')}</h1>
            </div>
            <div className="fridge__stats">
              <span className="fridge__stat">{t('nevera.products_count_other', { count: productos.length })}</span>
            </div>
          </header>

          {/* Lista */}
          <section className="fridge__list">
            <div className="fridge__list-top">
              <h2 className="fridge__section-title">{t('nevera.all_products')}</h2>
              <div className="fridge__list-actions">
                {editMode && (
                  <div className="fridge__sort">
                    <span className="fridge__sort-label">{t('nevera.sort_label')}</span>
                    <button
                      className={`fridge__sort-btn${sortDir ? ' fridge__sort-btn--active' : ''}`}
                      onClick={toggleSort}
                    >
                      {t('nevera.sort_qty')}
                      <SortIcon size={11} strokeWidth={2} />
                    </button>
                  </div>
                )}
                <button
                  className={`fridge__edit-btn${editMode ? ' fridge__edit-btn--active' : ''}`}
                  onClick={() => { setEditMode(v => !v); setAddOpen(false); setDropdownOpen(false); }}
                >
                  {editMode ? t('nevera.done') : t('nevera.modify')}
                </button>
              </div>
            </div>

            {/* Barra añadir / eliminar (solo en modo edición) */}
            {editMode && (
              <div className="fridge__add-bar">
                {addOpen ? (
                  <>
                    <input
                      className="fridge__add-input"
                      type="text"
                      placeholder={t('nevera.product_placeholder')}
                      value={addNombre}
                      onChange={e => setAddNombre(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleAñadir()}
                      autoFocus
                    />
                    <div className="fridge__add-qty">
                      <button className="product__btn product__btn--qty" onClick={() => setAddCantidad(v => Math.max(1, v - 1))}><Minus size={14} strokeWidth={2.5} /></button>
                      <span className="fridge__add-qty-val">{addCantidad} {addCantidad === 1 ? t('nevera.unit_singular') : t('nevera.unit_plural')}</span>
                      <button className="product__btn product__btn--qty" onClick={() => setAddCantidad(v => v + 1)}><Plus size={14} strokeWidth={2.5} /></button>
                    </div>
                    <button className="fridge__add-submit" onClick={handleAñadir}>{t('nevera.submit_add')}</button>
                    <button className="fridge__add-cancel" onClick={() => { setAddOpen(false); setAddNombre(''); setAddCantidad(1); }} aria-label={t('nevera.cancel')}>
                      <X size={16} strokeWidth={2} />
                    </button>
                  </>
                ) : delOpen ? (
                  <>
                    <input
                      className="fridge__add-input"
                      type="text"
                      placeholder={t('nevera.product_placeholder')}
                      value={delNombre}
                      onChange={e => setDelNombre(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleEliminarManual()}
                      autoFocus
                    />
                    <div className="fridge__add-qty">
                      <button className="product__btn product__btn--qty" onClick={() => setDelCantidad(v => Math.max(1, v - 1))}><Minus size={14} strokeWidth={2.5} /></button>
                      <span className="fridge__add-qty-val">{delCantidad} {delCantidad === 1 ? t('nevera.unit_singular') : t('nevera.unit_plural')}</span>
                      <button className="product__btn product__btn--qty" onClick={() => setDelCantidad(v => v + 1)}><Plus size={14} strokeWidth={2.5} /></button>
                    </div>
                    <button className="fridge__add-submit fridge__add-submit--del" onClick={handleEliminarManual}>{t('nevera.submit_remove')}</button>
                    <button className="fridge__add-cancel" onClick={() => { setDelOpen(false); setDelNombre(''); setDelCantidad(1); }} aria-label={t('nevera.cancel')}>
                      <X size={16} strokeWidth={2} />
                    </button>
                  </>
                ) : (
                  <div className="fridge__bar-actions">
                    <div className="fridge__add-dropdown" ref={dropdownRef}>
                      <button
                        className={`fridge__add-open${dropdownOpen ? ' fridge__add-open--active' : ''}`}
                        onClick={() => setDropdownOpen(v => !v)}
                      >
                        <Plus size={14} strokeWidth={2.5} />
                        {t('nevera.add')}
                        <ChevronDown size={13} strokeWidth={2} className={`fridge__add-chevron${dropdownOpen ? ' fridge__add-chevron--open' : ''}`} />
                      </button>
                      {dropdownOpen && (
                        <ul className="fridge__add-menu">
                          <li>
                            <button className="fridge__add-menu-item" onClick={() => { setDropdownOpen(false); setAddOpen(true); }}>
                              <Pencil size={14} strokeWidth={1.5} />
                              {t('nevera.manual')}
                            </button>
                          </li>
                          <li>
                            <button className="fridge__add-menu-item" onClick={() => { setDropdownOpen(false); setCameraAction('add'); setCameraMode('ticket'); }}>
                              <Receipt size={14} strokeWidth={1.5} />
                              {t('nevera.ticket')}
                            </button>
                          </li>
                          <li>
                            <button className="fridge__add-menu-item" onClick={() => { setDropdownOpen(false); setCameraAction('add'); setCameraMode('barcode'); }}>
                              <ScanLine size={14} strokeWidth={1.5} />
                              {t('nevera.barcode')}
                            </button>
                          </li>
                        </ul>
                      )}
                    </div>

                    <div className="fridge__add-dropdown" ref={delDropdownRef}>
                      <button
                        className={`fridge__add-open fridge__add-open--del${delDropdownOpen ? ' fridge__add-open--active' : ''}`}
                        onClick={() => setDelDropdownOpen(v => !v)}
                      >
                        <Minus size={14} strokeWidth={2.5} />
                        {t('nevera.remove')}
                        <ChevronDown size={13} strokeWidth={2} className={`fridge__add-chevron${delDropdownOpen ? ' fridge__add-chevron--open' : ''}`} />
                      </button>
                      {delDropdownOpen && (
                        <ul className="fridge__add-menu fridge__add-menu--del">
                          <li>
                            <button className="fridge__add-menu-item" onClick={() => { setDelDropdownOpen(false); setDelOpen(true); }}>
                              <Pencil size={14} strokeWidth={1.5} />
                              {t('nevera.manual')}
                            </button>
                          </li>
                          <li>
                            <button className="fridge__add-menu-item" onClick={() => { setDelDropdownOpen(false); setCameraAction('remove'); setCameraMode('ticket'); }}>
                              <Receipt size={14} strokeWidth={1.5} />
                              {t('nevera.ticket')}
                            </button>
                          </li>
                          <li>
                            <button className="fridge__add-menu-item" onClick={() => { setDelDropdownOpen(false); setCameraAction('remove'); setCameraMode('barcode'); }}>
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

            <table className="fridge__table">
              <thead>
                <tr>
                  <th className="fridge__th fridge__th--nombre">{t('nevera.product_header')}</th>
                  <th className="fridge__th fridge__th--qty">{t('nevera.qty_header')}</th>
                  {editMode && <th className="fridge__th fridge__th--btns" />}
                </tr>
              </thead>
              <tbody>
                {sortedProductos.map(producto => (
                  <tr key={producto.id} className="product">
                    <td className="product__info">
                      <div className="product__info-top">
                        <span className="product__nombre">{producto.nombre}</span>
                        {producto.categoria ? <span className="product__categoria">{producto.categoria}</span> : null}
                      </div>
                      <button
                        className={`product__add-lista-btn${addedToListId === producto.id ? ' product__add-lista-btn--added' : ''}`}
                        onClick={() => añadirALista(producto)}
                      >
                        {addedToListId === producto.id ? '✓ Añadido' : '+ Añadir a mi lista'}
                      </button>
                    </td>
                    <td className="product__cantidad-cell">
                      {editMode ? (
                        <div className="product__cantidad">
                          <button
                            className="product__btn product__btn--qty"
                            onClick={() => restar(producto.id)}
                            aria-label={t('nevera.subtract_label')}
                          >
                            <Minus size={14} strokeWidth={2.5} />
                          </button>
                          <span className="product__qty-val">{producto.cantidad}</span>
                          <button
                            className="product__btn product__btn--qty"
                            onClick={() => sumar(producto.id)}
                            aria-label={t('nevera.add_label')}
                          >
                            <Plus size={14} strokeWidth={2.5} />
                          </button>
                        </div>
                      ) : (
                        <span className="product__qty-readonly">{producto.cantidad}</span>
                      )}
                    </td>
                    {editMode && (
                      <td className="product__acciones-cell">
                        <div className="product__acciones">
                          <button
                            className="product__btn product__btn--delete"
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
