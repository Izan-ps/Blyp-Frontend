import { useState, useRef, useEffect, useCallback } from 'react';
import {
  Refrigerator, Plus, Minus, Trash2,
  ArrowUp, ArrowDown, ChevronsUpDown,
  ChevronDown, Pencil, Receipt, ScanLine, Camera, X, ShoppingCart,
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
  const [addOpen, setAddOpen]           = useState(false);
  const [addNombre, setAddNombre]       = useState('');
  const [addCantidad, setAddCantidad]   = useState(1);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [cameraMode, setCameraMode]     = useState(null);
  const [cameraAction, setCameraAction] = useState('add');
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [listaModal, setListaModal] = useState(null); // { producto, cantidadEnLista }
  const [listaModalCantidad, setListaModalCantidad] = useState(1);
  const [listaModalAdded, setListaModalAdded] = useState(false);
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
    if (!addNombre.trim()) { setAddOpen(false); return; }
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
      window.dispatchEvent(new CustomEvent('blyp:mensajes-update'));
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

  function abrirModalLista(producto) {
    setListaModal({ producto });
    setListaModalCantidad(1);
    setListaModalAdded(false);
  }

  async function confirmarAñadirALista() {
    await fetch(`${API}/api/listas/auto/items`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ nombre: listaModal.producto.nombre, cantidad: listaModalCantidad }),
    });
    setListaModalAdded(true);
    setTimeout(() => setListaModal(null), 1500);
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
                ¿Seguro que quieres eliminar <strong>{prod?.nombre}</strong> de tu nevera? Esta acción no se puede deshacer.
              </p>
              <div className="fridge__threshold-footer">
                <button className="fridge__threshold-btn-secondary" onClick={() => setDeleteConfirmId(null)}>
                  Cancelar
                </button>
                <button className="fridge__threshold-btn-primary fridge__threshold-btn-primary--danger" onClick={() => { eliminar(deleteConfirmId); setDeleteConfirmId(null); }}>
                  Sí, eliminar
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {listaModal && (
        <div className="fridge__threshold-overlay" onClick={() => !listaModalAdded && setListaModal(null)}>
          <div className="fridge__threshold-modal" onClick={e => e.stopPropagation()}>
            {listaModalAdded ? (
              <div className="fridge__lista-modal-added">
                <span className="fridge__lista-modal-check">✓</span>
                <p>¡Añadido a tu lista!</p>
              </div>
            ) : (
              <>
                <div className="fridge__threshold-header">
                  <span className="fridge__threshold-title">Añadir a mi lista</span>
                  <button className="fridge__threshold-close" onClick={() => setListaModal(null)}>
                    <X size={18} strokeWidth={2} />
                  </button>
                </div>
                <p className="fridge__threshold-product">{listaModal.producto.nombre}</p>
                <div className="fridge__lista-modal-qty">
                  <span className="fridge__lista-modal-qty-label">Añadir {listaModalCantidad} ud{listaModalCantidad !== 1 ? 's' : ''}</span>
                  <button className="product__btn product__btn--qty" onClick={() => setListaModalCantidad(v => Math.max(1, v - 1))}><Minus size={14} strokeWidth={2.5} /></button>
                  <button className="product__btn product__btn--qty" onClick={() => setListaModalCantidad(v => v + 1)}><Plus size={14} strokeWidth={2.5} /></button>
                </div>
                <div className="fridge__threshold-footer">
                  <button className="fridge__threshold-btn-secondary" onClick={() => setListaModal(null)}>
                    Cancelar
                  </button>
                  <button className="fridge__threshold-btn-primary" onClick={confirmarAñadirALista}>
                    Añadir
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}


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
              </div>
            </div>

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
            {cargando ? (
              <p className="fridge__loading">{t('nevera.loading')}</p>
            ) : productos.length === 0 ? (
              <div className="fridge__empty">
                <p className="fridge__empty-msg">Tu nevera está vacía</p>
                <button className="fridge__empty-btn" onClick={() => setAddOpen(true)}>
                  Añade tu primer producto
                </button>
              </div>
            ) : (
              <table className="fridge__table">
                <thead>
                  <tr>
                    <th className="fridge__th fridge__th--nombre">{t('nevera.product_header')}</th>
                    <th className="fridge__th fridge__th--qty">{t('nevera.qty_header')}</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedProductos.map(producto => (
                    <tr key={producto.id} className="product">
                      <td className="product__info">
                        <div className="product__info-top">
                          <span className="product__nombre">{producto.nombre}</span>
                          {producto.categoria ? <span className="product__categoria">{producto.categoria}</span> : null}
                          <button
                            className="product__cart-btn"
                            onClick={() => abrirModalLista(producto)}
                            title="Añadir a mi lista"
                            aria-label="Añadir a mi lista"
                          >
                            <ShoppingCart size={14} strokeWidth={1.5} />
                          </button>
                          <button
                            className="product__cart-btn product__cart-btn--delete"
                            onClick={() => setDeleteConfirmId(producto.id)}
                            title="Eliminar producto"
                            aria-label="Eliminar producto"
                          >
                            <Trash2 size={14} strokeWidth={1.5} />
                          </button>
                        </div>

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
                      </td>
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
