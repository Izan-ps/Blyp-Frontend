import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Trash2, ChevronDown, ChevronUp, ChevronsUpDown } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './AdminPage.css';

const API = import.meta.env.VITE_API_URL ?? 'http://localhost:8080';

const ROLES = ['ROLE_USER', 'ROLE_PRO', 'ROLE_ADMIN'];

const ROLE_LABEL = {
  ROLE_USER:  { label: 'User',  color: 'admin-role--user' },
  ROLE_PRO:   { label: 'Pro',   color: 'admin-role--pro' },
  ROLE_ADMIN: { label: 'Admin', color: 'admin-role--admin' },
};

const COLS = [
  { key: 'nombre',     label: 'Nombre' },
  { key: 'email',      label: 'Email' },
  { key: 'role',       label: 'Rol' },
  { key: 'verificado', label: 'Verificado' },
  { key: 'has2fa',     label: '2FA' },
  { key: 'createdAt',  label: 'Registro' },
];

function SortIcon({ col, sortCol, sortDir }) {
  if (sortCol !== col) return <ChevronsUpDown size={12} className="admin__sort-icon admin__sort-icon--inactive" />;
  return sortDir === 'asc'
    ? <ChevronUp size={12} className="admin__sort-icon" />
    : <ChevronDown size={12} className="admin__sort-icon" />;
}

export default function AdminPage() {
  const { token, user } = useAuth();
  const navigate = useNavigate();

  const [usuarios, setUsuarios] = useState([]);
  const [stats, setStats]       = useState(null);
  const [cargando, setCargando] = useState(true);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [busqueda, setBusqueda] = useState('');
  const [filtroRol, setFiltroRol] = useState('todos');
  const [sortCol, setSortCol]   = useState('createdAt');
  const [sortDir, setSortDir]   = useState('desc');

  const authHeaders = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };

  useEffect(() => {
    if (!user) return;
    Promise.all([
      fetch(`${API}/api/admin/usuarios`, { headers: authHeaders }),
      fetch(`${API}/api/admin/stats`,    { headers: authHeaders }),
    ]).then(async ([resU, resS]) => {
      if (resU.ok) setUsuarios(await resU.json());
      if (resS.ok) setStats(await resS.json());
    }).finally(() => setCargando(false));
  }, [token]);

  function toggleSort(col) {
    if (sortCol === col) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortCol(col); setSortDir('asc'); }
  }

  async function cambiarRole(id, role) {
    await fetch(`${API}/api/admin/usuarios/${id}/role`, {
      method: 'PATCH', headers: authHeaders,
      body: JSON.stringify({ role }),
    });
    setUsuarios(p => p.map(u => u.id === id ? { ...u, role } : u));
  }

  async function eliminarUsuario(id) {
    await fetch(`${API}/api/admin/usuarios/${id}`, { method: 'DELETE', headers: authHeaders });
    setUsuarios(p => p.filter(u => u.id !== id));
    setConfirmDelete(null);
  }

  const filtrados = usuarios
    .filter(u =>
      (filtroRol === 'todos' || u.role === filtroRol) &&
      (u.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
       u.email.toLowerCase().includes(busqueda.toLowerCase()))
    )
    .sort((a, b) => {
      let va = a[sortCol] ?? '';
      let vb = b[sortCol] ?? '';
      if (typeof va === 'boolean') { va = va ? 1 : 0; vb = vb ? 1 : 0; }
      if (va < vb) return sortDir === 'asc' ? -1 : 1;
      if (va > vb) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });

  return (
    <div className="admin">
      <header className="admin__header">
        <div className="admin__header-left">
          <Shield size={24} strokeWidth={1.5} className="admin__header-icon" />
          <h1>Panel de administración</h1>
        </div>
        <button className="admin__back-btn" onClick={() => navigate('/dashboard')}>← Volver</button>
      </header>

      {confirmDelete && (() => {
        const u = usuarios.find(x => x.id === confirmDelete);
        return (
          <div className="admin__overlay" onClick={() => setConfirmDelete(null)}>
            <div className="admin__confirm" onClick={e => e.stopPropagation()}>
              <p className="admin__confirm-title">Eliminar usuario</p>
              <p className="admin__confirm-msg">¿Seguro que quieres eliminar a <strong>{u?.nombre}</strong> ({u?.email})? Esta acción no se puede deshacer.</p>
              <div className="admin__confirm-footer">
                <button className="admin__btn admin__btn--cancel" onClick={() => setConfirmDelete(null)}>Cancelar</button>
                <button className="admin__btn admin__btn--danger" onClick={() => eliminarUsuario(confirmDelete)}>Sí, eliminar</button>
              </div>
            </div>
          </div>
        );
      })()}

      <div className="admin__body">

        {stats && (
          <div className="admin__stats">
            <div className="admin__stat-card">
              <span className="admin__stat-val">{stats.total}</span>
              <span className="admin__stat-label">Usuarios totales</span>
            </div>
            <div className="admin__stat-card">
              <span className="admin__stat-val admin__stat-val--pro">{stats.pro}</span>
              <span className="admin__stat-label">Plan Pro</span>
            </div>
            <div className="admin__stat-card">
              <span className="admin__stat-val">{stats.verificados}</span>
              <span className="admin__stat-label">Verificados</span>
            </div>
            <div className="admin__stat-card">
              <span className="admin__stat-val admin__stat-val--new">{stats.nuevosUltimos7dias}</span>
              <span className="admin__stat-label">Nuevos (7 días)</span>
            </div>
          </div>
        )}

        <div className="admin__table-wrap">
          <div className="admin__table-header">
            <h2>Usuarios <span className="admin__count">({filtrados.length})</span></h2>
            <div className="admin__filters">
              <div className="admin__rol-filter">
                {['todos', ...ROLES].map(r => (
                  <button
                    key={r}
                    className={`admin__rol-btn${filtroRol === r ? ' admin__rol-btn--active' : ''}`}
                    onClick={() => setFiltroRol(r)}
                  >
                    {r === 'todos' ? 'Todos' : ROLE_LABEL[r]?.label}
                  </button>
                ))}
              </div>
              <input
                className="admin__search"
                type="text"
                placeholder="Buscar por nombre o email..."
                value={busqueda}
                onChange={e => setBusqueda(e.target.value)}
              />
            </div>
          </div>

          {cargando ? (
            <p className="admin__empty">Cargando...</p>
          ) : filtrados.length === 0 ? (
            <p className="admin__empty">No hay usuarios.</p>
          ) : (
            <table className="admin__table">
              <thead>
                <tr>
                  {COLS.map(col => (
                    <th key={col.key} className="admin__th--sortable" onClick={() => toggleSort(col.key)}>
                      <span className="admin__th-inner">
                        {col.label}
                        <SortIcon col={col.key} sortCol={sortCol} sortDir={sortDir} />
                      </span>
                    </th>
                  ))}
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filtrados.map(u => (
                  <tr key={u.id} className={u.email === user?.email ? 'admin__row--me' : ''}>
                    <td className="admin__td-nombre">{u.nombre}</td>
                    <td className="admin__td-email">{u.email}</td>
                    <td>
                      <div className="admin__role-wrap">
                        <span className={`admin-role ${ROLE_LABEL[u.role]?.color}`}>
                          {ROLE_LABEL[u.role]?.label ?? u.role}
                        </span>
                        {u.email !== user?.email && (
                          <div className="admin__role-select-wrap">
                            <select
                              className="admin__role-select"
                              value={u.role}
                              onChange={e => cambiarRole(u.id, e.target.value)}
                            >
                              {ROLES.map(r => (
                                <option key={r} value={r}>{ROLE_LABEL[r]?.label ?? r}</option>
                              ))}
                            </select>
                            <ChevronDown size={11} className="admin__role-chevron" />
                          </div>
                        )}
                      </div>
                    </td>
                    <td>{u.verificado ? '✓' : '✗'}</td>
                    <td>{u.has2fa ? '✓' : '—'}</td>
                    <td className="admin__td-fecha">{u.createdAt ? new Date(u.createdAt).toLocaleDateString('es-ES') : '—'}</td>
                    <td>
                      {u.email !== user?.email && (
                        <button className="admin__delete-btn" onClick={() => setConfirmDelete(u.id)} title="Eliminar usuario">
                          <Trash2 size={14} strokeWidth={1.5} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
