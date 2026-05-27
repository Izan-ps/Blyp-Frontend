const API = import.meta.env.VITE_API_URL ?? 'http://localhost:8080';

// Lee el token directamente de sessionStorage en lugar de usar el contexto de React.
// Esto permite llamar a estas funciones desde cualquier sitio sin depender del árbol de componentes.
function getToken() {
  try {
    const raw = sessionStorage.getItem('blyp_auth');
    return raw ? JSON.parse(raw).token : null;
  } catch {
    return null;
  }
}

function authHeaders() {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function fetchMensajes() {
  const res = await fetch(`${API}/api/mensajes`, {
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error('Error al cargar mensajes');
  return res.json();
}

export async function deleteMensaje(id) {
  const res = await fetch(`${API}/api/mensajes/${id}`, {
    method: 'DELETE',
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error('Error al eliminar mensaje');
}
