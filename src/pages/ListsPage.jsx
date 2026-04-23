import { useState, useEffect } from 'react';
import { NavLink, useSearchParams, useNavigate, Link } from 'react-router-dom';
import {
  ClipboardList, Plus, Minus, Trash2, Pencil, Check, ChevronDown,
  ChevronRight, Zap, Bookmark, ArrowLeft,
  Menu, X, Lock,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavItems } from '../hooks/useNavItems';
import AppNav from '../components/AppNav';
import Footer from '../components/Footer';
import './ListsPage.css';

const HUB_CARDS = [
  { id: 'guardadas', title: 'Mis listas guardadas', icon: Bookmark,      description: 'Accede y gestiona tus listas guardadas.' },
  { id: 'auto',      title: 'Lista automática',     icon: Zap,           description: 'Lista generada automáticamente según tu nevera.' },
  { id: 'nueva',     title: 'Mi lista',              icon: Plus,          description: 'Tu lista de la compra personalizada.' },
];

const LISTA_AUTO_INICIAL = [
  { id: 1, nombre: 'Leche entera',   cantidad: 2 },
  { id: 2, nombre: 'Pan de molde',   cantidad: 1 },
  { id: 3, nombre: 'Huevos',         cantidad: 12 },
  { id: 4, nombre: 'Tomates cherry', cantidad: 1 },
  { id: 5, nombre: 'Yogur natural',  cantidad: 4 },
];

const LISTAS_GUARDADAS_INICIAL = [
  { id: 1, nombre: 'Compra semanal', items: [
    { id: 101, nombre: 'Pasta',        cantidad: 2 },
    { id: 102, nombre: 'Tomate frito', cantidad: 3 },
    { id: 103, nombre: 'Aceite',       cantidad: 1 },
  ]},
  { id: 2, nombre: 'Desayunos', items: [
    { id: 201, nombre: 'Leche',        cantidad: 2 },
    { id: 202, nombre: 'Cereales',     cantidad: 1 },
    { id: 203, nombre: 'Mantequilla',  cantidad: 1 },
  ]},
];

let nextGuardadaId = 10;
let nextItemId     = 1000;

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
  const { user } = useAuth();
  const isPro = user?.isPro ?? false;
  const navItems = useNavItems();

  // Vista derivada de la URL para que el botón atrás del navegador funcione
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [navOpen, setNavOpen] = useState(false);

  const vParam  = searchParams.get('v');
  const idParam = searchParams.get('id');
  const view = (vParam === 'edit' && idParam) ? { id: Number(idParam) } : (vParam || null);
  const isUsar     = vParam === 'usar' && Boolean(idParam);
  const usarIsAuto = isUsar && idParam === 'auto';
  const usarId     = isUsar && !usarIsAuto ? Number(idParam) : null;

  // ── Datos ────────────────────────────────────────────────────────
  const [listaAuto, setListaAuto]             = useState(LISTA_AUTO_INICIAL);
  const [listasGuardadas, setListasGuardadas] = useState(LISTAS_GUARDADAS_INICIAL);

  // ── Estado del editor (compartido entre auto / nueva / saved) ────
  // Para auto: editorItems refleja listaAuto en tiempo real
  // Para nueva y saved: editorItems es una copia local que se confirma al guardar
  const [editorItems, setEditorItems]   = useState([]);
  const [editorNombre, setEditorNombre] = useState('');
  const [editorError, setEditorError]   = useState('');

  // Formulario añadir ítem (compartido)
  const [addOpen, setAddOpen]         = useState(false);
  const [addNombre, setAddNombre]     = useState('');
  const [addCantidad, setAddCantidad] = useState(1);

  // Estado modo compra (usar lista)
  const [usarItems, setUsarItems] = useState([]);

  // Edición de nombre en listas guardadas (vista guardadas)
  const [editingId, setEditingId]         = useState(null);
  const [editingNombre, setEditingNombre] = useState('');
  const [editError, setEditError]         = useState('');
  const [expandedId, setExpandedId]       = useState(null);

  // ── Helpers de vista ─────────────────────────────────────────────
  const isSavedEdit = view && typeof view === 'object' && view.id;
  const isEditor    = view === 'auto' || view === 'nueva' || isSavedEdit;

  // Clave estable para el efecto de inicialización
  const viewKey = isUsar ? `usar-${idParam}` : isSavedEdit ? `edit-${view.id}` : (view ?? 'hub');

  // Inicializar estado del editor al cambiar de vista (incluso con botón atrás del navegador)
  useEffect(() => {
    if (isUsar) {
      const items = usarIsAuto
        ? listaAuto
        : (listasGuardadas.find(l => l.id === usarId)?.items ?? []);
      setUsarItems(items.map(i => ({ ...i, completado: false })));
    } else if (view === 'nueva') {
      try {
        const pending = JSON.parse(localStorage.getItem('blyp_pending_list') ?? '[]');
        setEditorItems(pending.map(i => ({ id: nextItemId++, nombre: i.nombre, cantidad: i.cantidad })));
        if (pending.length > 0) localStorage.removeItem('blyp_pending_list');
      } catch (_) {
        setEditorItems([]);
      }
      setEditorNombre('');
      setEditorError('');
    } else if (isSavedEdit) {
      const lista = listasGuardadas.find(l => l.id === view.id);
      if (lista) {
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

  function openEditor(mode) {
    if (mode === 'auto')        navigate('/lists?v=auto');
    else if (mode === 'nueva')  navigate('/lists?v=nueva');
    else                        navigate(`/lists?v=edit&id=${mode.id}`);
  }

  function goBack() {
    navigate(-1);
  }

  // ── Operaciones del editor ───────────────────────────────────────
  function editorSumar(id) {
    if (view === 'auto') {
      setListaAuto(p => p.map(i => i.id === id ? { ...i, cantidad: i.cantidad + 1 } : i));
    } else {
      setEditorItems(p => p.map(i => i.id === id ? { ...i, cantidad: i.cantidad + 1 } : i));
    }
  }

  function editorRestar(id) {
    if (view === 'auto') {
      setListaAuto(p => p.map(i => i.id === id && i.cantidad > 1 ? { ...i, cantidad: i.cantidad - 1 } : i));
    } else {
      setEditorItems(p => p.map(i => i.id === id && i.cantidad > 1 ? { ...i, cantidad: i.cantidad - 1 } : i));
    }
  }

  function editorEliminar(id) {
    if (view === 'auto') {
      setListaAuto(p => p.filter(i => i.id !== id));
    } else {
      setEditorItems(p => p.filter(i => i.id !== id));
    }
  }

  function handleAddItem(e) {
    e.preventDefault();
    const nombre = addNombre.trim();
    if (!nombre) return;
    const newItem = { id: nextItemId++, nombre, cantidad: addCantidad };
    if (view === 'auto') {
      setListaAuto(p => [...p, newItem]);
    } else {
      setEditorItems(p => [...p, newItem]);
    }
    setAddNombre(''); setAddCantidad(1); setAddOpen(false);
  }

  function handleSaveEditor() {
    const nombre = editorNombre.trim();
    if (view === 'nueva') {
      if (!nombre) { setEditorError('El nombre no puede estar vacío'); return; }
      const dup = listasGuardadas.some(l => l.nombre.toLowerCase() === nombre.toLowerCase())
        || nombre.toLowerCase() === 'lista automática';
      if (dup) { setEditorError('Ya existe una lista con ese nombre'); return; }
      setListasGuardadas(p => [...p, { id: nextGuardadaId++, nombre, items: editorItems }]);
      navigate('/lists?v=guardadas', { replace: true });
    } else if (isSavedEdit) {
      if (!nombre) { setEditorError('El nombre no puede estar vacío'); return; }
      const dup = listasGuardadas.some(l => l.id !== view.id && l.nombre.toLowerCase() === nombre.toLowerCase());
      if (dup) { setEditorError('Ya existe una lista con ese nombre'); return; }
      setListasGuardadas(p => p.map(l => l.id === view.id ? { ...l, nombre, items: editorItems } : l));
      navigate('/lists?v=guardadas', { replace: true });
    }
  }

  // ── Operaciones en vista guardadas ───────────────────────────────
  function eliminarLista(id) {
    setListasGuardadas(p => p.filter(l => l.id !== id));
    if (expandedId === id) setExpandedId(null);
  }

  function confirmEdit(id) {
    const nombre = editingNombre.trim();
    if (!nombre) return;
    const dup = listasGuardadas.some(l => l.id !== id && l.nombre.toLowerCase() === nombre.toLowerCase());
    if (dup) { setEditError('Ya existe una lista con ese nombre'); return; }
    setListasGuardadas(p => p.map(l => l.id === id ? { ...l, nombre } : l));
    setEditingId(null); setEditError('');
  }

  // ── Títulos y datos actuales ─────────────────────────────────────
  const viewTitle = isUsar          ? (usarIsAuto ? 'Lista automática' : (listasGuardadas.find(l => l.id === usarId)?.nombre ?? 'Usar lista'))
    : view === 'guardadas' ? 'Mis listas guardadas'
    : view === 'auto'  ? 'Lista automática'
    : view === 'nueva' ? 'Mi lista'
    : isSavedEdit      ? (listasGuardadas.find(l => l.id === view.id)?.nombre ?? 'Editar lista')
    : 'Mis Listas';

  const currentItems = view === 'auto' ? listaAuto : editorItems;

  return (
    <div className="lists">

      {/* ── Header mobile ── */}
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
        <nav className={`lists__mobile-nav ${navOpen ? 'listas__mobile-nav--open' : ''}`}>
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

      {/* ── Cuerpo ── */}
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
              <main className="lists__hub-main">
                <div className="lists__hub-grid">
                  {HUB_CARDS.map(({ id, title, icon: Icon, description }) => (
                    <button key={id} className="lists-card" onClick={() => id === 'nueva' ? openEditor('nueva') : id === 'auto' ? openEditor('auto') : navigate('/lists?v=guardadas')}>
                      <div className="lists-card__icon-wrap"><Icon className="lists-card__icon" strokeWidth={1.5} /></div>
                      <h2 className="lists-card__title">{title}</h2>
                      <p className="lists-card__desc">{description}</p>
                    </button>
                  ))}
                </div>
              </main>
              <div className="lists__hub-mobile">
                {HUB_CARDS.map(({ id, title, icon: Icon, description }) => (
                  <button key={id} className="lists-nav-card" onClick={() => id === 'nueva' ? openEditor('nueva') : id === 'auto' ? openEditor('auto') : navigate('/lists?v=guardadas')}>
                    <div className="lists-nav-card__icon"><Icon size={22} strokeWidth={1.5} /></div>
                    <div className="lists-nav-card__info">
                      <span className="lists-nav-card__title">{title}</span>
                      <span className="lists-nav-card__sub">{description}</span>
                    </div>
                    <ChevronRight size={16} strokeWidth={1.5} className="lists-nav-card__chevron" />
                  </button>
                ))}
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

                {/* Auto list — solo expandible, sin edición desde aquí */}
                <div className="saved-lista saved-lista--auto">
                  <div className="saved-lista__top">
                    <div className="saved-lista__name-row">
                      <Zap size={13} strokeWidth={2} className="saved-lista__auto-icon" />
                      <span className="saved-lista__nombre">Lista automática</span>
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
                      {listaAuto.map(item => (
                        <li key={item.id} className="saved-lista__item-row">
                          <span>{item.nombre}</span>
                          <span className="saved-lista__item-qty">{item.cantidad} {item.cantidad === 1 ? 'ud' : 'uds'}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {listasGuardadas.length === 0 ? (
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

          {/* ══ VISTA: Usar lista (modo compra) ══ */}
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

                  {/* ── Columna izquierda: ítems ── */}
                  <div className="lists__editor-items">
                    <div className="lists__editor-items-scroll">
                      {currentItems.length === 0 && !addOpen && (
                        <p className="lists__view-empty">No hay productos en esta lista</p>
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

                  {/* ── Columna derecha: nombre + guardar ── */}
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
                      </>
                    ) : (
                      <div className="lists__editor-auto-note">
                        <Zap size={18} strokeWidth={1.5} />
                        <p>Los cambios en la lista automática se aplican en tiempo real y se reflejan en tus listas guardadas.</p>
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
