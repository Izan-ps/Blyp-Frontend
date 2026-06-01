import { useState, useEffect, useCallback, useRef } from 'react';
import { NavLink, useSearchParams, useNavigate, Link } from 'react-router-dom';
import {
  ClipboardList, Plus, Minus, Trash2, Pencil, Check, ChevronDown,
  ChevronRight, Zap, Bookmark, ArrowLeft,
  Menu, X, Lock, Clock,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavItems } from '../hooks/useNavItems';
import AppNav from '../components/AppNav';
import Footer from '../components/Footer';
import './ListsPage.css';

const API = import.meta.env.VITE_API_URL ?? 'http://localhost:8080';

const HUB_CARDS = [
  { id: 'guardadas', title: 'Mis listas guardadas', icon: Bookmark, description: 'Accede y gestiona tus listas guardadas.' },
  { id: 'auto',      title: 'Lista automática',     icon: Zap,      description: 'Lista generada automáticamente según tu nevera.' },
  { id: 'nueva',     title: 'Mi lista',             icon: Plus,     description: 'Tu lista de la compra personalizada.' },
];

function ItemRow({ item, onSumar, onRestar, onEliminar }) {
  return (
    <div className="lists-item">
      <span className="lists-item__nombre">{item.nombre}</span>
      <div className="lists-item__acciones">
        <button className="lists-item__btn lists-item__btn--qty" onClick={() => onRestar(item.id)} aria-label="Restar"><Minus size={12} strokeWidth={2.5} /></button>
        <span className="lists-item__qty">{item.cantidad} {item.cantidad === 1 ? 'ud' : 'uds'}</span>
        <button className="lists-item__btn lists-item__btn--qty" onClick={() => onSumar(item.id)} aria-label="Sumar"><Plus size={12} strokeWidth={2.5} /></button>
        <button className="lists-item__btn lists-item__btn--delete" onClick={() => onEliminar(item.id)} aria-label="Eliminar"><Trash2 size={14} strokeWidth={1.5} /></button>
      </div>
    </div>
  );
}

export default function ListsPage() {
  const { user, token } = useAuth();
  const isPro   = user?.isPro ?? false;
  const navItems = useNavItems();

  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [navOpen, setNavOpen] = useState(false);

  // La página es URL-driven: el parámetro ?v= determina qué vista se muestra.
  // Valores posibles: hub (sin ?v), guardadas, auto, nueva, usar&id=X, edit&id=X
  const vParam  = searchParams.get('v');
  const idParam = searchParams.get('id');
  const view       = (vParam === 'edit' && idParam) ? { id: idParam } : (vParam || null);
  const isUsar     = vParam === 'usar' && Boolean(idParam);
  const usarIsAuto = isUsar && idParam === 'auto';
  const usarId     = isUsar && !usarIsAuto ? idParam : null;

  const authHeaders = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };

  const [listaAuto,       setListaAuto]       = useState([]);
  const [listasGuardadas, setListasGuardadas] = useState([]);
  const [cargando,        setCargando]        = useState(true);

  const [editorItems,   setEditorItems]   = useState([]);
  const [editorNombre,  setEditorNombre]  = useState('');
  const [editorError,   setEditorError]   = useState('');

  const [addOpen,    setAddOpen]    = useState(false);
  const [addNombre,  setAddNombre]  = useState('');
  const [addCantidad, setAddCantidad] = useState(1);

  const [usarItems, setUsarItems] = useState([]);

  const [editingId,     setEditingId]     = useState(null);
  const [editingNombre, setEditingNombre] = useState('');
  const [editError,     setEditError]     = useState('');
  const [expandedId,    setExpandedId]    = useState(null);
  const [saveError,     setSaveError]     = useState('');
  const [deleteListaId, setDeleteListaId] = useState(null);

  // ── Recurrencias ──
  const [recurrencias,       setRecurrencias]       = useState([]);
  const [recOpen,            setRecOpen]            = useState(false);
  const [recNombre,          setRecNombre]          = useState('');
  const [recCantidad,        setRecCantidad]        = useState(1);
  const [recDias,            setRecDias]            = useState(7);
  const [recSugerencias,     setRecSugerencias]     = useState([]);
  const [recEditId,          setRecEditId]          = useState(null);

  const editInitialized = useRef(false);

  const isSavedEdit = view && typeof view === 'object' && view.id;
  const isEditor    = view === 'auto' || view === 'nueva' || isSavedEdit;

  // viewKey cambia cada vez que se navega a una vista diferente. Se usa como
  // dependencia en el useEffect que inicializa el estado del editor, para
  // garantizar un reset limpio al cambiar de vista (por ejemplo, de edit a nueva).
  const viewKey = isUsar ? `usar-${idParam}` : isSavedEdit ? `edit-${view.id}` : (view ?? 'hub');

  const [productosNevera, setProductosNevera] = useState([]);

  const cargarDatos = useCallback(async () => {
    setCargando(true);
    try {
      const [resListas, resAuto, resRec, resNevera] = await Promise.all([
        fetch(`${API}/api/listas`,               { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${API}/api/listas/auto`,           { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${API}/api/listas/recurrencias`,   { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${API}/api/nevera`,                { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      if (resListas.ok)  setListasGuardadas(await resListas.json());
      if (resAuto.ok)    setListaAuto(await resAuto.json());
      if (resRec.ok)     setRecurrencias(await resRec.json());
      if (resNevera.ok)  setProductosNevera(await resNevera.json());
    } finally {
      setCargando(false);
    }
  }, [token]);

  useEffect(() => { cargarDatos(); }, [cargarDatos]);

  useEffect(() => {
    editInitialized.current = false;
    setSaveError('');
    if (isUsar) {
      const items = usarIsAuto
        ? listaAuto
        : (listasGuardadas.find(l => l.id === usarId)?.items ?? []);
      setUsarItems(items.map(i => ({ ...i, completado: false })));
    } else if (view === 'nueva') {
      try {
        // Pre-carga los productos que el usuario añadió desde FridgePage ("+ Añadir a mi lista").
        // Se borran del localStorage después de leerlos para no volver a cargarlos la próxima vez.
        const pending = JSON.parse(localStorage.getItem('blyp_pending_lista') ?? '[]');
        setEditorItems(pending.map(i => ({ id: crypto.randomUUID(), nombre: i.nombre, cantidad: i.cantidad })));
        if (pending.length > 0) localStorage.removeItem('blyp_pending_lista');
      } catch (_) {
        setEditorItems([]);
      }
      setEditorNombre('');
      setEditorError('');
    } else if (isSavedEdit) {
      const lista = listasGuardadas.find(l => l.id === view.id);
      if (lista) {
        editInitialized.current = true;
        setEditorItems(lista.items.map(i => ({ ...i })));
        setEditorNombre(lista.nombre);
      }
      setEditorError('');
    } else {
      setEditorError('');
    }
    setAddOpen(false);
    setAddNombre('');
    setAddCantidad(1);
  }, [viewKey]); // eslint-disable-line react-hooks/exhaustive-deps

  // Inicializa el editor cuando la lista llega de la API después de que ya estamos
  // en la vista ?v=edit (acceso directo por URL o refresh de página).
  // editInitialized evita sobreescribir cambios del usuario si los datos se recargan.
  useEffect(() => {
    if (!isSavedEdit || editInitialized.current) return;
    const lista = listasGuardadas.find(l => l.id === view?.id);
    if (!lista) return;
    editInitialized.current = true;
    setEditorItems(lista.items.map(i => ({ ...i })));
    setEditorNombre(lista.nombre);
    setEditorError('');
  }, [listasGuardadas]); // eslint-disable-line react-hooks/exhaustive-deps

  function recNombreChange(val) {
    setRecNombre(val);
    if (val.trim().length < 1) { setRecSugerencias([]); return; }
    const lower = val.toLowerCase();
    const sugs = productosNevera
      .filter(p => p.nombre.toLowerCase().includes(lower))
      .map(p => p.nombre);
    setRecSugerencias([...new Set(sugs)].slice(0, 5));
  }

  function recReset() {
    setRecNombre(''); setRecCantidad(1); setRecDias(7);
    setRecSugerencias([]); setRecEditId(null);
  }

  async function recGuardar() {
    if (!recNombre.trim()) return;
    const body = JSON.stringify({ nombre: recNombre.trim(), cantidad: recCantidad, cadaDias: recDias });
    if (recEditId) {
      const res = await fetch(`${API}/api/listas/recurrencias/${recEditId}`, { method: 'PUT', headers: authHeaders, body });
      if (res.ok) { const updated = await res.json(); setRecurrencias(p => p.map(r => r.id === recEditId ? updated : r)); }
    } else {
      const res = await fetch(`${API}/api/listas/recurrencias`, { method: 'POST', headers: authHeaders, body });
      if (res.ok) { const created = await res.json(); setRecurrencias(p => [...p, created]); }
    }
    recReset();
  }

  async function recEliminar(id) {
    await fetch(`${API}/api/listas/recurrencias/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
    setRecurrencias(p => p.filter(r => r.id !== id));
  }

  function recEditar(r) {
    setRecEditId(r.id); setRecNombre(r.nombre);
    setRecCantidad(r.cantidad); setRecDias(r.cadaDias);
    setRecSugerencias([]); setRecOpen(true);
  }

  function openEditor(mode) {
    if (mode === 'auto')       navigate('/lists?v=auto');
    else if (mode === 'nueva') navigate('/lists?v=nueva');
    else                       navigate(`/lists?v=edit&id=${mode.id}`);
  }

  function goBack() { navigate(-1); }

  function editorSumar(id) {
    if (view === 'auto') setListaAuto(p => p.map(i => i.id === id ? { ...i, cantidad: i.cantidad + 1 } : i));
    else setEditorItems(p => p.map(i => i.id === id ? { ...i, cantidad: i.cantidad + 1 } : i));
  }

  function editorRestar(id) {
    if (view === 'auto') setListaAuto(p => p.map(i => i.id === id && i.cantidad > 1 ? { ...i, cantidad: i.cantidad - 1 } : i));
    else setEditorItems(p => p.map(i => i.id === id && i.cantidad > 1 ? { ...i, cantidad: i.cantidad - 1 } : i));
  }

  async function editorEliminar(id) {
    if (view === 'auto') {
      const item = listaAuto.find(i => i.id === id);
      if (item?.manual) {
        await fetch(`${API}/api/listas/auto/items/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
      }
      setListaAuto(p => p.filter(i => i.id !== id));
    } else {
      setEditorItems(p => p.filter(i => i.id !== id));
    }
  }

  function handleAddItem(e) {
    e.preventDefault();
    const nombre = addNombre.trim();
    if (!nombre) return;
    const newItem = { id: crypto.randomUUID(), nombre, cantidad: addCantidad };
    if (view === 'auto') setListaAuto(p => [...p, newItem]);
    else setEditorItems(p => [...p, newItem]);
    setAddNombre(''); setAddCantidad(1); setAddOpen(false);
  }

  async function handleSaveEditor() {
    const nombre = editorNombre.trim();
    if (!nombre) { setEditorError('El nombre no puede estar vacío'); return; }

    const dup = listasGuardadas.some(l =>
      l.id !== (isSavedEdit ? view.id : null) &&
      l.nombre.toLowerCase() === nombre.toLowerCase()
    );
    if (dup) { setEditorError('Ya existe una lista con ese nombre'); return; }

    setSaveError('');
    const body = JSON.stringify({
      nombre,
      items: editorItems.map(({ nombre: n, cantidad }) => ({ nombre: n, cantidad })),
    });

    if (view === 'nueva') {
      const res = await fetch(`${API}/api/listas`, { method: 'POST', headers: authHeaders, body });
      if (res.ok) {
        const nueva = await res.json();
        setListasGuardadas(p => [nueva, ...p]);
        navigate('/lists', { replace: true });
      } else {
        const data = await res.json().catch(() => ({}));
        setSaveError(data.error ?? 'Error al guardar la lista');
      }
    } else if (isSavedEdit) {
      const res = await fetch(`${API}/api/listas/${view.id}`, { method: 'PUT', headers: authHeaders, body });
      if (res.ok) {
        const actualizada = await res.json();
        setListasGuardadas(p => p.map(l => l.id === view.id ? actualizada : l));
        navigate('/lists', { replace: true });
      } else {
        const data = await res.json().catch(() => ({}));
        setSaveError(data.error ?? 'Error al guardar los cambios');
      }
    }
  }

  async function eliminarLista(id) {
    const res = await fetch(`${API}/api/listas/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      setListasGuardadas(p => p.filter(l => l.id !== id));
      if (expandedId === id) setExpandedId(null);
    }
  }

  async function confirmEdit(id) {
    const nombre = editingNombre.trim();
    if (!nombre) return;
    const dup = listasGuardadas.some(l => l.id !== id && l.nombre.toLowerCase() === nombre.toLowerCase());
    if (dup) { setEditError('Ya existe una lista con ese nombre'); return; }

    const lista = listasGuardadas.find(l => l.id === id);
    const body = JSON.stringify({
      nombre,
      items: lista.items.map(({ nombre: n, cantidad }) => ({ nombre: n, cantidad })),
    });
    const res = await fetch(`${API}/api/listas/${id}`, { method: 'PUT', headers: authHeaders, body });
    if (res.ok) {
      const actualizada = await res.json();
      setListasGuardadas(p => p.map(l => l.id === id ? actualizada : l));
    }
    setEditingId(null); setEditError('');
  }

  const viewTitle = isUsar          ? (usarIsAuto ? 'Lista automática' : (listasGuardadas.find(l => l.id === usarId)?.nombre ?? 'Usar lista'))
    : view === 'guardadas' ? 'Mis listas guardadas'
    : view === 'auto'      ? 'Lista automática / Mi lista'
    : view === 'nueva'     ? 'Mi lista'
    : isSavedEdit          ? (listasGuardadas.find(l => l.id === view.id)?.nombre ?? 'Editar lista')
    : 'Mis Listas';

  const currentItems = view === 'auto' ? listaAuto : editorItems;

  return (
    <div className="lists">

      {deleteListaId && (() => {
        const lista = listasGuardadas.find(l => l.id === deleteListaId);
        return (
          <div className="lists__confirm-overlay" onClick={() => setDeleteListaId(null)}>
            <div className="lists__confirm-modal" onClick={e => e.stopPropagation()}>
              <p className="lists__confirm-title">Eliminar lista</p>
              <p className="lists__confirm-msg">¿Seguro que quieres eliminar <strong>{lista?.nombre}</strong>? Esta acción no se puede deshacer.</p>
              <div className="lists__confirm-footer">
                <button className="lists__confirm-btn lists__confirm-btn--cancel" onClick={() => setDeleteListaId(null)}>Cancelar</button>
                <button className="lists__confirm-btn lists__confirm-btn--danger" onClick={() => { eliminarLista(deleteListaId); setDeleteListaId(null); }}>Sí, eliminar</button>
              </div>
            </div>
          </div>
        );
      })()}

      <div className={`lists__mobile-header${navOpen ? ' lists__mobile-header--nav-open' : ''}`}>
        <div className={`lists__mobile-brand${view ? ' lists__mobile-brand--back' : ''}`}>
          {view ? (
            <button className="lists__back-btn" onClick={goBack} aria-label="Volver">
              <ArrowLeft size={18} strokeWidth={1.5} />
            </button>
          ) : (
            <Link to="/dashboard" className="lists__mobile-logo-link">
              <img src={isPro ? '/Blyp-Pro-Icon.svg' : '/Blyp-Normal-Icon.svg'} alt="Blyp" className="lists__mobile-logo" />
            </Link>
          )}
          <span className="lists__mobile-title">{viewTitle}</span>
        </div>
        <nav className={`lists__mobile-nav ${navOpen ? 'lists__mobile-nav--open' : ''}`}>
          {navItems.map(({ to, icon: Icon, label, pro }) => {
            const locked = pro && !isPro;
            return (
              <NavLink key={to} to={to}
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
        <button className="lists__mobile-hamburger" onClick={() => setNavOpen(v => !v)} aria-label={navOpen ? 'Cerrar navegación' : 'Abrir navegación'}>
          {navOpen ? <X size={20} strokeWidth={1.5} /> : <Menu size={20} strokeWidth={1.5} />}
        </button>
      </div>

      <div className="lists__body">
        <AppNav isOpen={navOpen} onClose={() => setNavOpen(false)} />

        <div className="lists__content">

          {/* ══ HUB ══ */}
          {!view && (
            <>
              <header className="lists__header">
                <div className="lists__header-title">
                  <ClipboardList size={28} strokeWidth={1.5} className="lists__header-icon" />
                  <h1>Mis Listas</h1>
                </div>
              </header>
              <div className="lists__view-body">

                <div className="saved-lista saved-lista--auto">
                  <div className="saved-lista__top">
                    <div className="saved-lista__name-row">
                      <Zap size={13} strokeWidth={2} className="saved-lista__auto-icon" />
                      <span className="saved-lista__nombre">Lista automática / Mi lista</span>
                      <span className="saved-lista__badge">Auto</span>
                    </div>
                    <div className="saved-lista__right">
                      <button className="saved-lista__btn-usar" onClick={() => navigate('/lists?v=usar&id=auto')}>Usar</button>
                      <button className="saved-lista__btn-editar" onClick={() => openEditor('auto')}>Editar</button>
                    </div>
                  </div>
                  <span className="saved-lista__meta">{listaAuto.length} productos · se actualiza automáticamente</span>
                </div>

                {cargando ? (
                  <p className="lists__view-empty">Cargando listas...</p>
                ) : listasGuardadas.map(lista => (
                  <div key={lista.id} className="saved-lista">
                    <div className="saved-lista__top">
                      <div className="saved-lista__name-row">
                        <span className="saved-lista__nombre">{lista.nombre}</span>
                        <button className="saved-lista__icon-btn saved-lista__icon-btn--delete" onClick={() => setDeleteListaId(lista.id)} title="Eliminar lista">
                          <Trash2 size={13} strokeWidth={1.5} />
                        </button>
                      </div>
                      <div className="saved-lista__right">
                        <button className="saved-lista__btn-usar" onClick={() => navigate(`/lists?v=usar&id=${lista.id}`)}>Usar</button>
                        <button className="saved-lista__btn-editar" onClick={() => openEditor(lista)}>Editar</button>
                      </div>
                    </div>
                    <span className="saved-lista__meta">{lista.items.length} productos</span>
                  </div>
                ))}

                <button className="lists__hub-add-btn" onClick={() => openEditor('nueva')}>
                  <Plus size={16} strokeWidth={2.5} />
                  Añadir lista
                </button>

                {/* ── Añadir por tiempo ── */}
                <div className="lists__rec-section">
                  <div className="lists__rec-header" onClick={() => setRecOpen(v => !v)}>
                    <div className="lists__rec-header-left">
                      <Clock size={15} strokeWidth={1.5} className="lists__rec-icon" />
                      <span className="lists__rec-title">Añadir por tiempo</span>
                      <span className="lists__rec-count">{recurrencias.length}</span>
                    </div>
                    <ChevronDown size={14} strokeWidth={2} className={`lists__rec-chevron${recOpen ? ' lists__rec-chevron--open' : ''}`} />
                  </div>

                  {recOpen && (
                    <div className="lists__rec-body">
                      {recurrencias.length > 0 && (
                        <ul className="lists__rec-list">
                          {recurrencias.map(r => (
                            <li key={r.id} className="lists__rec-item">
                              <div className="lists__rec-item-info">
                                <span className="lists__rec-item-nombre">{r.nombre}</span>
                                <span className="lists__rec-item-meta">{r.cantidad} ud{r.cantidad !== 1 ? 's' : ''} · cada {r.cadaDias} día{r.cadaDias !== 1 ? 's' : ''}</span>
                                <span className="lists__rec-item-proximo">Próximo: {new Date(r.proximoAñadido).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}</span>
                              </div>
                              <div className="lists__rec-item-btns">
                                <button className="lists__rec-btn lists__rec-btn--edit" onClick={() => recEditar(r)}>Editar</button>
                                <button className="lists__rec-btn lists__rec-btn--delete" onClick={() => recEliminar(r.id)}>Eliminar</button>
                              </div>
                            </li>
                          ))}
                        </ul>
                      )}

                      <div className="lists__rec-form">
                        <div className="lists__rec-form-row">
                          <div className="lists__rec-input-wrap">
                            <input
                              className="lists__rec-input"
                              type="text"
                              placeholder="Nombre del producto"
                              value={recNombre}
                              onChange={e => recNombreChange(e.target.value)}
                              autoComplete="off"
                            />
                            {recSugerencias.length > 0 && (
                              <ul className="lists__rec-sugerencias">
                                {recSugerencias.map(s => (
                                  <li key={s} className="lists__rec-sugerencia" onClick={() => { setRecNombre(s); setRecSugerencias([]); }}>
                                    {s}
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                        </div>
                        <div className="lists__rec-form-row">
                          <div className="lists__rec-counter">
                            <span className="lists__rec-counter-label">Añadir {recCantidad} ud{recCantidad !== 1 ? 's' : ''}</span>
                            <button className="lists-item__btn lists-item__btn--qty" onClick={() => setRecCantidad(v => Math.max(1, v - 1))}><Minus size={12} strokeWidth={2.5} /></button>
                            <button className="lists-item__btn lists-item__btn--qty" onClick={() => setRecCantidad(v => v + 1)}><Plus size={12} strokeWidth={2.5} /></button>
                          </div>
                          <div className="lists__rec-counter">
                            <span className="lists__rec-counter-label">Cada {recDias} día{recDias !== 1 ? 's' : ''}</span>
                            <button className="lists-item__btn lists-item__btn--qty" onClick={() => setRecDias(v => Math.max(1, v - 1))}><Minus size={12} strokeWidth={2.5} /></button>
                            <button className="lists-item__btn lists-item__btn--qty" onClick={() => setRecDias(v => v + 1)}><Plus size={12} strokeWidth={2.5} /></button>
                          </div>
                        </div>
                        <div className="lists__rec-form-actions">
                          {recEditId && <button className="lists__rec-cancel" onClick={recReset}>Cancelar</button>}
                          <button className="lists__rec-save" onClick={recGuardar} disabled={!recNombre.trim()}>
                            {recEditId ? 'Guardar cambios' : 'Añadir recurrencia'}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

              </div>
            </>
          )}

          {/* ══ VISTA: Mis listas guardadas ══ */}
          {view === 'guardadas' && (
            <>
              <header className="lists__header">
                <div className="lists__header-title">
                  <button className="lists__desktop-back" onClick={() => navigate(-1)} aria-label="Volver"><ArrowLeft size={20} strokeWidth={1.5} /></button>
                  <Bookmark size={24} strokeWidth={1.5} className="lists__header-icon" />
                  <h1>Mis listas guardadas</h1>
                </div>
              </header>
              <div className="lists__view-body">

                <div className="saved-lista saved-lista--auto">
                  <div className="saved-lista__top">
                    <div className="saved-lista__name-row">
                      <Zap size={13} strokeWidth={2} className="saved-lista__auto-icon" />
                      <span className="saved-lista__nombre">Lista automática / Mi lista</span>
                      <span className="saved-lista__badge">Auto</span>
                    </div>
                    <div className="saved-lista__right">
                      <button className="saved-lista__btn-usar" onClick={() => navigate('/lists?v=usar&id=auto')}>Usar</button>
                      <button className="saved-lista__expand-btn" onClick={() => setExpandedId(p => p === 'auto' ? null : 'auto')}>
                        <ChevronDown size={14} strokeWidth={2} className={`saved-lista__chevron${expandedId === 'auto' ? ' saved-lista__chevron--open' : ''}`} />
                      </button>
                    </div>
                  </div>
                  <span className="saved-lista__meta">{listaAuto.length} productos · se actualiza automáticamente</span>
                  {expandedId === 'auto' && (
                    <ul className="saved-lista__items">
                      {listaAuto.length === 0
                        ? <li className="saved-lista__item-row" style={{ color: 'var(--color-warm-gray)', fontStyle: 'italic' }}>Ningún producto por debajo del mínimo</li>
                        : listaAuto.map((item, i) => (
                          <li key={item.id ?? i} className="saved-lista__item-row">
                            <span>{item.nombre}</span>
                            <span className="saved-lista__item-qty">{item.cantidad} {item.cantidad === 1 ? 'ud' : 'uds'}</span>
                          </li>
                        ))}
                    </ul>
                  )}
                </div>

                {cargando ? (
                  <p className="lists__view-empty">Cargando listas...</p>
                ) : listasGuardadas.length === 0 ? (
                  <p className="lists__view-empty">Aún no has guardado ninguna lista</p>
                ) : listasGuardadas.map(lista => (
                  <div key={lista.id} className="saved-lista">
                    <div className="saved-lista__top">
                      <div className="saved-lista__name-row">
                        {editingId === lista.id ? (
                          <>
                            <input className="saved-lista__edit-input" value={editingNombre}
                              onChange={e => { setEditingNombre(e.target.value); setEditError(''); }}
                              onKeyDown={e => e.key === 'Enter' && confirmEdit(lista.id)} autoFocus />
                            <button className="saved-lista__icon-btn saved-lista__icon-btn--confirm" onClick={() => confirmEdit(lista.id)}><Check size={14} strokeWidth={2.5} /></button>
                            <button className="saved-lista__icon-btn" onClick={() => setEditingId(null)}><X size={14} strokeWidth={2} /></button>
                          </>
                        ) : (
                          <>
                            <span className="saved-lista__nombre">{lista.nombre}</span>
                            <button className="saved-lista__icon-btn" onClick={() => { setEditingId(lista.id); setEditingNombre(lista.nombre); setEditError(''); }} title="Editar nombre"><Pencil size={13} strokeWidth={1.5} /></button>
                            <button className="saved-lista__icon-btn saved-lista__icon-btn--delete" onClick={() => eliminarLista(lista.id)} title="Eliminar"><Trash2 size={13} strokeWidth={1.5} /></button>
                          </>
                        )}
                      </div>
                      <div className="saved-lista__right">
                        <button className="saved-lista__btn-usar" onClick={() => navigate(`/lists?v=usar&id=${lista.id}`)}>Usar</button>
                        <button className="saved-lista__btn-editar" onClick={() => openEditor(lista)}>Editar</button>
                        <button className="saved-lista__expand-btn" onClick={() => setExpandedId(p => p === lista.id ? null : lista.id)}>
                          <ChevronDown size={14} strokeWidth={2} className={`saved-lista__chevron${expandedId === lista.id ? ' saved-lista__chevron--open' : ''}`} />
                        </button>
                      </div>
                    </div>
                    {editError && editingId === lista.id && <span className="saved-lista__error">{editError}</span>}
                    <span className="saved-lista__meta">{lista.items.length} productos</span>
                    {expandedId === lista.id && (
                      <ul className="saved-lista__items">
                        {lista.items.map(item => (
                          <li key={item.id} className="saved-lista__item-row">
                            <span>{item.nombre}</span>
                            <span className="saved-lista__item-qty">{item.cantidad} {item.cantidad === 1 ? 'ud' : 'uds'}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}

          {/* ══ VISTA: Usar lista (modo compra) ══
               Los checkboxes son solo estado local — no se persisten en la BD.
               El campo 'completado' en item_lista existe en la BD pero aquí
               se ignora intencionalmente: cada sesión de compra empieza limpia. */}
          {isUsar && (
            <>
              <header className="lists__header">
                <div className="lists__header-title">
                  <button className="lists__desktop-back" onClick={goBack} aria-label="Volver"><ArrowLeft size={20} strokeWidth={1.5} /></button>
                  {usarIsAuto
                    ? <Zap size={24} strokeWidth={1.5} className="lists__header-icon" />
                    : <Bookmark size={24} strokeWidth={1.5} className="lists__header-icon" />}
                  <h1>{viewTitle}</h1>
                </div>
              </header>
              <div className="lists__view-body">
                <div className="lists__usar-layout">
                  {usarItems.length === 0 ? (
                    <p className="lists__view-empty">Esta lista no tiene productos</p>
                  ) : (
                    <>
                      <ul className="lists__usar-list">
                        {usarItems.map(item => (
                          <li
                            key={item.id}
                            className={`lists__usar-item${item.completado ? ' lists__usar-item--done' : ''}`}
                            onClick={() => setUsarItems(p => p.map(i => i.id === item.id ? { ...i, completado: !i.completado } : i))}
                          >
                            <span className={`lists__usar-check${item.completado ? ' lists__usar-check--done' : ''}`} aria-hidden="true">
                              {item.completado && <Check size={12} strokeWidth={2.5} />}
                            </span>
                            <span className="lists__usar-nombre">{item.nombre}</span>
                            <span className="lists__usar-qty">{item.cantidad} {item.cantidad === 1 ? 'ud' : 'uds'}</span>
                          </li>
                        ))}
                      </ul>
                      <div className="lists__usar-footer">
                        <span className="lists__usar-progress">
                          {usarItems.filter(i => i.completado).length} / {usarItems.length} productos
                        </span>
                        <button
                          className="lists__usar-reset"
                          onClick={() => setUsarItems(p => p.map(i => ({ ...i, completado: false })))}
                        >
                          Reiniciar
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </>
          )}

          {/* ══ VISTA EDITORA (auto / nueva / saved) ══ */}
          {isEditor && (
            <>
              <header className="lists__header">
                <div className="lists__header-title">
                  <button className="lists__desktop-back" onClick={goBack} aria-label="Volver"><ArrowLeft size={20} strokeWidth={1.5} /></button>
                  {view === 'auto'  && <Zap      size={24} strokeWidth={1.5} className="lists__header-icon" />}
                  {view === 'nueva' && <Plus     size={24} strokeWidth={1.5} className="lists__header-icon" />}
                  {isSavedEdit      && <Bookmark size={24} strokeWidth={1.5} className="lists__header-icon" />}
                  <h1>{viewTitle}</h1>
                </div>
              </header>
              <div className="lists__view-body">
                <div className="lists__editor-layout">

                  <div className="lists__editor-items">
                    {currentItems.length > 0 && (
                      <div className="lists__items-col-header">
                        <span>Producto</span>
                        <span>Uds. a comprar</span>
                      </div>
                    )}
                    <div className="lists__editor-items-scroll">
                      {currentItems.length === 0 && !addOpen && (
                        <p className="lists__view-empty">
                          {view === 'auto'
                            ? 'No hay productos en tu lista. Añade desde la nevera o pulsa + para añadir manualmente.'
                            : 'No hay productos en esta lista'}
                        </p>
                      )}
                      {currentItems.map(item => (
                        <ItemRow key={item.id} item={item} onSumar={editorSumar} onRestar={editorRestar} onEliminar={editorEliminar} />
                      ))}
                    </div>
                    {addOpen ? (
                      <form className="lista-add-form" onSubmit={handleAddItem}>
                        <input className="lista-add-input" type="text" placeholder="Nombre del producto" value={addNombre} onChange={e => setAddNombre(e.target.value)} autoFocus />
                        <div className="lista-add-qty">
                          <button type="button" className="lists-item__btn lists-item__btn--qty" onClick={() => setAddCantidad(v => Math.max(1, v - 1))}><Minus size={12} strokeWidth={2.5} /></button>
                          <span>{addCantidad} {addCantidad === 1 ? 'ud' : 'uds'}</span>
                          <button type="button" className="lists-item__btn lists-item__btn--qty" onClick={() => setAddCantidad(v => v + 1)}><Plus size={12} strokeWidth={2.5} /></button>
                        </div>
                        <button type="submit" className="lista-add-submit">Añadir</button>
                        <button type="button" className="lista-add-cancel" onClick={() => { setAddOpen(false); setAddNombre(''); setAddCantidad(1); }}><X size={15} strokeWidth={2} /></button>
                      </form>
                    ) : (
                      <button className="lista-add-btn" onClick={() => setAddOpen(true)}><Plus size={14} strokeWidth={2.5} />Añadir producto</button>
                    )}
                  </div>

                  <div className="lists__editor-side">
                    {(view === 'nueva' || isSavedEdit) ? (
                      <>
                        <div className="lista-nueva__name-row">
                          <label className="lista-nueva__label">Nombre de la lista</label>
                          <input
                            className={`lista-nueva__name-input${editorError ? ' lista-nueva__name-input--error' : ''}`}
                            type="text"
                            placeholder="Nombre de la lista"
                            value={editorNombre}
                            onChange={e => { setEditorNombre(e.target.value); setEditorError(''); }}
                          />
                          {editorError && <span className="lista-nueva__error">{editorError}</span>}
                        </div>
                        <button className="lista-nueva__save-btn" onClick={handleSaveEditor}>
                          {view === 'nueva' ? 'Guardar lista' : 'Guardar cambios'}
                        </button>
                        {saveError && <span className="lista-nueva__error">{saveError}</span>}
                      </>
                    ) : (
                      <div className="lists__editor-auto-note">
                        <Zap size={18} strokeWidth={1.5} />
                        <p>La lista automática se genera a partir de los productos de tu nevera que están por debajo del mínimo configurado.</p>
                      </div>
                    )}
                  </div>

                </div>
              </div>
            </>
          )}

          <Footer />
        </div>
      </div>
    </div>
  );
}
