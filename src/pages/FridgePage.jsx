import { useState, useRef, useEffect, useCallback } from 'react';
import {
  Refrigerator, Plus, Minus, Trash2,
  ArrowUp, ArrowDown, ChevronsUpDown,
  ChevronDown, Pencil, Receipt, ScanLine, Camera, X,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import AppNav from '../components/AppNav';
import MobilePageHeader from '../components/MobilePageHeader';
import Footer from '../components/Footer';
import CameraModal from '../components/CameraModal';
import { useAuth } from '../context/AuthContext';
import { formatCantidad, parseCantidad } from '../utils/fraccion';
import './FridgePage.css';

const API = import.meta.env.VITE_API_URL ?? 'http://localhost:8080';


export default function FridgePage() {
  const { t } = useTranslation();
  const { token } = useAuth();

  const [productos, setProductos]       = useState([]);
  const [cargando, setCargando]         = useState(true);
  const [navOpen, setNavOpen]           = useState(false);
  const [sortDir, setSortDir]           = useState(null);
  const [editMode, setEditMode]         = useState(false);
  const [addOpen, setAddOpen]           = useState(false);
  const [addNombre, setAddNombre]       = useState('');
  const [addCantidad, setAddCantidad]   = useState(1);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [cameraMode, setCameraMode]     = useState(null);
  const [cameraAction, setCameraAction] = useState('add');
  const [addedToListId, setAddedToListId] = useState(null);
  const [deleteConfirmId,  setDeleteConfirmId]  = useState(null);
  const dropdownRef = useRef(null);

  const authHeaders = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };

  const cargarProductos = useCallback(async () => {
    try {
      const res = await fetch(`${API}/api/nevera`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) setProductos(await res.json());
    } finally {
      setCargando(false);
    }
  }, [token]);

  useEffect(() => { cargarProductos(); }, [cargarProductos]);

  useEffect(() => {
    function handleOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setDropdownOpen(false);
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  async function handleAñadir() {
    if (!addNombre.trim()) return;
    const res = await fetch(`${API}/api/nevera/productos`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ nombre: addNombre.trim(), cantidad: addCantidad, categoria: '' }),
    });
    if (res.ok) {
      const p = await res.json();
      setProductos(prev => {
        const idx = prev.findIndex(e => e.id === p.id);
        return idx !== -1 ? prev.map(e => e.id === p.id ? p : e) : [...prev, p];
      });
    }
    setAddNombre('');
    setAddCantidad(1);
    setAddOpen(false);
  }

  // Ciclo de ordenación: null (orden original) → asc (menor a mayor) → desc (mayor a menor) → null
  function toggleSort() {
    setSortDir(prev => prev === null ? 'asc' : prev === 'asc' ? 'desc' : null);
  }

  const sortedProductos = sortDir
    ? [...productos].sort((a, b) => sortDir === 'asc' ? a.cantidad - b.cantidad : b.cantidad - a.cantidad)
    : productos;

  async function sumar(id) {
    const producto = productos.find(p => p.id === id);
    if (!producto) return;
    const nuevaCantidad = Math.round((parseFloat(producto.cantidad) + 0.5) * 1000) / 1000;
    const res = await fetch(`${API}/api/nevera/productos/${id}`, {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify({ nombre: producto.nombre, cantidad: nuevaCantidad, categoria: producto.categoria, codigoBarras: producto.codigoBarras ?? null, stockMinimo: producto.stockMinimo ?? null }),
    });
    if (res.ok) {
      const actualizado = await res.json();
      setProductos(prev => prev.map(p => p.id === id ? actualizado : p));
    }
  }

  async function restar(id) {
    const producto = productos.find(p => p.id === id);
    if (!producto || parseFloat(producto.cantidad) <= 0) return;
    const nuevaCantidad = Math.round((parseFloat(producto.cantidad) - 0.5) * 1000) / 1000;
    const res = await fetch(`${API}/api/nevera/productos/${id}`, {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify({ nombre: producto.nombre, cantidad: nuevaCantidad, categoria: producto.categoria, codigoBarras: producto.codigoBarras ?? null, stockMinimo: producto.stockMinimo ?? null }),
    });
    if (res.ok) {
      const actualizado = await res.json();
      setProductos(prev => prev.map(p => p.id === id ? actualizado : p));
    }
  }

  async function eliminar(id) {
    const res = await fetch(`${API}/api/nevera/productos/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) setProductos(prev => prev.filter(p => p.id !== id));
  }

  // Elimina o descuenta varios productos de una vez. Lo usa CameraModal en modo
  // "eliminar por barcode": escanea y descuenta la cantidad del producto identificado.
  async function eliminarLote(items) {
    const actualizados = [...productos];
    for (const { nombre, cantidad } of items) {
      const idx = actualizados.findIndex(p => p.nombre.toLowerCase() === nombre.toLowerCase());
      if (idx === -1) continue;
      const producto = actualizados[idx];
      const nuevaCantidad = producto.cantidad - cantidad;
      if (nuevaCantidad <= 0) {
        await fetch(`${API}/api/nevera/productos/${producto.id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        });
        actualizados.splice(idx, 1);
      } else {
        const res = await fetch(`${API}/api/nevera/productos/${producto.id}`, {
          method: 'PATCH',
          headers: authHeaders,
          body: JSON.stringify({ nombre: producto.nombre, cantidad: nuevaCantidad, categoria: producto.categoria, codigoBarras: producto.codigoBarras ?? null, stockMinimo: producto.stockMinimo ?? null }),
        });
        if (res.ok) actualizados[idx] = await res.json();
      }
    }
    setProductos([...actualizados]);
  }


  // Actualiza el stock mínimo de un producto. Cuando la cantidad cae por debajo
  // de este umbral, el producto aparece en la lista automática (/api/listas/auto).
  // Pasar nuevoMinimo=null elimina el umbral (botón "Sin mínimo").
  async function saveStockMinimo(producto, nuevoMinimo) {
    const res = await fetch(`${API}/api/nevera/productos/${producto.id}`, {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify({
        nombre: producto.nombre,
        cantidad: producto.cantidad,
        categoria: producto.categoria ?? '',
        codigoBarras: producto.codigoBarras ?? null,
        stockMinimo: nuevoMinimo,
      }),
    });
    if (res.ok) {
      const actualizado = await res.json();
      setProductos(prev => prev.map(p => p.id === producto.id ? actualizado : p));
    }
  }

  // Guarda el producto en localStorage para pre-cargar la vista "nueva" de ListsPage.
  // ListsPage lee 'blyp_pending_lista' al montar la vista ?v=nueva y lo borra tras leerlo.
  // Si el producto ya está en el pendiente, incrementa su cantidad en vez de duplicarlo.
  function añadirALista(producto) {
    try {
      const current = JSON.parse(localStorage.getItem('blyp_pending_lista') ?? '[]');
      const idx = current.findIndex(i => i.nombre.toLowerCase() === producto.nombre.toLowerCase());
      if (idx !== -1) {
        current[idx].cantidad += 1;
      } else {
        current.push({ nombre: producto.nombre, cantidad: 1 });
      }
      localStorage.setItem('blyp_pending_lista', JSON.stringify(current));
    } catch (_) {}

    setAddedToListId(producto.id);
    setTimeout(() => setAddedToListId(prev => prev === producto.id ? null : prev), 1200);
  }

  async function añadirLote(items) {
    const respuestas = [];
    for (const item of items) {
      const res = await fetch(`${API}/api/nevera/productos`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({ nombre: item.nombre, cantidad: item.cantidad, categoria: item.categoria ?? '', codigoBarras: item.codigoBarras ?? null }),
      });
      if (res.ok) respuestas.push(await res.json());
    }
    setProductos(prev => {
      const actualizados = [...prev];
      for (const p of respuestas) {
        const idx = actualizados.findIndex(e => e.id === p.id);
        if (idx !== -1) actualizados[idx] = p;
        else actualizados.push(p);
      }
      return actualizados;
    });
  }

  const SortIcon = sortDir === 'asc' ? ArrowUp : sortDir === 'desc' ? ArrowDown : ChevronsUpDown;

  return (
    <div className="fridge">
      {cameraMode && (
        <CameraModal
          mode={cameraMode}
          action={cameraAction}
          token={token}
          productos={productos}
          onClose={() => setCameraMode(null)}
          onAddProducts={cameraAction === 'remove' ? eliminarLote : añadirLote}
        />
      )}

      {deleteConfirmId && (() => {
        const prod = productos.find(p => p.id === deleteConfirmId);
        return (
          <div className="fridge__threshold-overlay" onClick={() => setDeleteConfirmId(null)}>
            <div className="fridge__threshold-modal fridge__delete-confirm" onClick={e => e.stopPropagation()}>
              <div className="fridge__threshold-header">
                <span className="fridge__threshold-title">Eliminar producto</span>
                <button className="fridge__threshold-close" onClick={() => setDeleteConfirmId(null)}>
                  <X size={18} strokeWidth={2} />
                </button>
              </div>
              <p className="fridge__threshold-product">{prod?.nombre}</p>
              <p className="fridge__delete-confirm__msg">
                Al eliminar este producto <strong>no se añadirá automáticamente</strong> a tu lista de la compra. Si lo necesitas, tendrás que añadirlo tú manualmente.
              </p>
              <div className="fridge__threshold-footer">
                <button className="fridge__threshold-btn-secondary" onClick={() => setDeleteConfirmId(null)}>
                  Cancelar
                </button>
                <button className="fridge__threshold-btn-primary fridge__threshold-btn-primary--danger" onClick={() => { eliminar(deleteConfirmId); setDeleteConfirmId(null); }}>
                  Eliminar igualmente
                </button>
              </div>
            </div>
          </div>
        );
      })()}


      <MobilePageHeader title={t('nevera.title')} navOpen={navOpen} setNavOpen={setNavOpen} />

      <div className="fridge__body">
        <AppNav isOpen={navOpen} onClose={() => setNavOpen(false)} />

        <div className="fridge__content">

          <header className="fridge__header">
            <div className="fridge__header-title">
              <Refrigerator size={28} strokeWidth={1.5} className="fridge__header-icon" />
              <h1>{t('nevera.title')}</h1>
            </div>
            <div className="fridge__stats">
              <span className="fridge__stat">{t('nevera.products_count_other', { count: productos.length })}</span>
            </div>
          </header>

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

            {editMode && (
              <>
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
                      <button className="product__btn product__btn--qty" onClick={() => setAddCantidad(v => Math.max(0.5, Math.round((parseCantidad(v) - 0.5) * 1000) / 1000))}><Minus size={14} strokeWidth={2.5} /></button>
                      <input
                        className="fridge__add-qty-input"
                        value={formatCantidad(addCantidad)}
                        onChange={e => setAddCantidad(parseCantidad(e.target.value) || 0.5)}
                        onBlur={e => { const v = parseCantidad(e.target.value); setAddCantidad(v > 0 ? v : 0.5); }}
                        aria-label="Cantidad"
                      />
                      <button className="product__btn product__btn--qty" onClick={() => setAddCantidad(v => Math.round((parseCantidad(v) + 0.5) * 1000) / 1000)}><Plus size={14} strokeWidth={2.5} /></button>
                    </div>
                    <button className="fridge__add-submit" onClick={handleAñadir}>{t('nevera.submit_add')}</button>
                    <button className="fridge__add-cancel" onClick={() => { setAddOpen(false); setAddNombre(''); setAddCantidad(1); }} aria-label={t('nevera.cancel')}>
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
                            <button className="fridge__add-menu-item" onClick={() => { setDropdownOpen(false); setCameraAction('add'); setCameraMode('photo'); }}>
                              <Camera size={14} strokeWidth={1.5} />
                              {t('nevera.photo')}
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

                    <button
                      className="fridge__add-open fridge__add-open--del"
                      onClick={() => { setCameraAction('remove'); setCameraMode('barcode'); }}
                    >
                      <Minus size={14} strokeWidth={2.5} />
                      {t('nevera.remove')}
                    </button>
                  </div>
                )}
              </div>
              {addOpen && (
                <p className="fridge__add-hint">{t('nevera.manual_hint')}</p>
              )}
              </>
            )}
            {cargando ? (
              <p className="fridge__loading">{t('nevera.loading')}</p>
            ) : productos.length === 0 ? (
              <div className="fridge__empty">
                <p className="fridge__empty-msg">Tu nevera está vacía</p>
                <button className="fridge__empty-btn" onClick={() => { setEditMode(true); setAddOpen(true); }}>
                  Añade tu primer producto
                </button>
              </div>
            ) : (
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

                        <div className="product__minimo">
                          <span className="product__minimo-label">Mín:</span>
                          {producto.stockMinimo != null ? (
                            <>
                              <button
                                className="product__btn product__btn--qty product__btn--mini"
                                onClick={() => saveStockMinimo(producto, producto.stockMinimo === 1 ? null : producto.stockMinimo - 1)}
                                aria-label="Reducir mínimo"
                              >
                                <Minus size={11} strokeWidth={2.5} />
                              </button>
                              <span className="product__minimo-val">{producto.stockMinimo}</span>
                              <button
                                className="product__btn product__btn--qty product__btn--mini"
                                onClick={() => saveStockMinimo(producto, producto.stockMinimo + 1)}
                                aria-label="Aumentar mínimo"
                              >
                                <Plus size={11} strokeWidth={2.5} />
                              </button>
                            </>
                          ) : (
                            <button
                              className="product__minimo-set"
                              onClick={() => saveStockMinimo(producto, 1)}
                            >
                              Sin mínimo
                            </button>
                          )}
                        </div>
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
                            <span className="product__qty-val">{formatCantidad(producto.cantidad)}</span>
                            <button
                              className="product__btn product__btn--qty"
                              onClick={() => sumar(producto.id)}
                              aria-label={t('nevera.add_label')}
                            >
                              <Plus size={14} strokeWidth={2.5} />
                            </button>
                          </div>
                        ) : (
                          <span className="product__qty-readonly">{formatCantidad(producto.cantidad)}</span>
                        )}
                      </td>
                      {editMode && (
                        <td className="product__acciones-cell">
                          <div className="product__acciones">
                            <button
                              className="product__btn product__btn--delete"
                              onClick={() => producto.stockMinimo != null ? setDeleteConfirmId(producto.id) : eliminar(producto.id)}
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
            )}
          </section>
          <Footer />
        </div>
      </div>
    </div>
  );
}
