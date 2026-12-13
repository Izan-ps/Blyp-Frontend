// Cliente de la API. Todas las pantallas hablan con el backend a través de aquí.
export const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:8080';
/** Identifica esta pestaña: así, al llegar un aviso en directo de un cambio que hizo ella misma, no recarga otra vez. */
export const ID_CLIENTE = globalThis.crypto?.randomUUID?.() ?? String(Math.random()).slice(2);
export const CLAVE_SESION = 'blyp_auth';

export class ApiError extends Error {
  constructor(mensaje, estado) {
    super(mensaje);
    this.estado = estado;
  }
}

let alCaducarSesion = () => {};
export function onSesionCaducada(fn) { alCaducarSesion = fn; }

// En el plan gratis de Render el servidor se duerme si nadie lo usa y tarda en despertar:
// si una petición pasa de 4 s se avisa, para que no parezca que la app se ha colgado
let lentas = 0;
let alCambiarLentitud = () => {};
export function onServidorLento(fn) { alCambiarLentitud = fn; }

export function leerSesion() {
  try {
    const raw = localStorage.getItem(CLAVE_SESION);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

const POR_ESTADO = {
  400: 'Revisa los datos e inténtalo otra vez.',
  404: 'No lo encontramos.',
  409: 'Eso choca con algo que ya existe.',
  413: 'El archivo es demasiado grande.',
  429: 'Demasiados intentos. Espera un momento.',
  500: 'Algo ha fallado en el servidor. Prueba en un rato.',
  502: 'El servicio externo no responde ahora mismo.',
  503: 'El servicio no está disponible ahora mismo.',
};

// Mientras Render despierta el servidor (hasta ~1 min), las peticiones fallan como si no hubiera
// red: su proxy responde sin las cabeceras CORS o con 502/503/504. Se reintenta hasta 90 s
// (con el aviso «Despertando el servidor…» en pantalla) antes de dar error.
const ESPERA_MAX = 90_000;
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

async function pedir(url, opciones) {
  const inicio = Date.now();
  for (let intento = 0; ; intento++) {
    const quedaTiempo = () => Date.now() - inicio < ESPERA_MAX;
    try {
      const res = await fetch(url, opciones);
      const delProxy = [502, 503, 504].includes(res.status) && !res.headers.get('content-type')?.includes('application/json');
      if (!delProxy || !quedaTiempo()) return res;
    } catch (e) {
      // Sin internet de verdad no tiene sentido esperar
      if (!navigator.onLine || !quedaTiempo()) throw e;
    }
    await esperar(Math.min(1500 * 2 ** intento, 8000));
  }
}

export async function api(ruta, { method = 'GET', body, auth = true } = {}) {
  const headers = { 'X-Cliente': ID_CLIENTE };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const token = auth ? leerSesion()?.token : null;
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  let lenta = false;
  const reloj = setTimeout(() => { lenta = true; if (lentas++ === 0) alCambiarLentitud(true); }, 4000);
  try {
    res = await pedir(BASE + ruta, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
  } catch {
    throw new ApiError(
      navigator.onLine ? 'El servidor no responde. Prueba otra vez en un momento.' : 'No tienes conexión a internet. Compruébala y reinténtalo.',
      0,
    );
  } finally {
    clearTimeout(reloj);
    if (lenta && --lentas === 0) alCambiarLentitud(false);
  }

  // Con sesión, 401/403 significa token caducado o inválido
  if (token && (res.status === 401 || res.status === 403)) {
    alCaducarSesion();
    throw new ApiError('Tu sesión ha caducado. Vuelve a entrar.', res.status);
  }
  if (res.status === 204) return null;

  const datos = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(datos?.error ?? POR_ESTADO[res.status] ?? 'Algo ha fallado.', res.status);
  return datos;
}

const post = (ruta, body) => api(ruta, { method: 'POST', body });

export const auth = {
  login: (email, password) => api('/api/auth/login', { method: 'POST', body: { email, password }, auth: false }),
  registro: (nombre, email, password) => api('/api/auth/register', { method: 'POST', body: { nombre, email, password }, auth: false }),
  verificar: (email, codigo) => api('/api/auth/verificar', { method: 'POST', body: { email, codigo }, auth: false }),
  reenviar: (email) => api('/api/auth/reenviar', { method: 'POST', body: { email }, auth: false }),
  verificar2fa: (email, codigo) => api('/api/auth/verificar-2fa', { method: 'POST', body: { email, codigo }, auth: false }),
};

export const despensa = {
  listar: () => api('/api/despensa'),
  /** items: [{ nombre, cantidad, unidad?, categoria?, codigoBarras?, precioUnidad? }] */
  /** dictado: true si viene de un dictado de la despensa (gasta uno del cupo anual). */
  entrada: (items, origen = 'MANUAL', tienda, { dictado = false } = {}) =>
    post(`/api/despensa/entradas${dictado ? '?dictado=true' : ''}`, { origen, tienda, items }),
  /** items: [{ productoId?, nombre?, cantidad }] */
  salida: (items, origen = 'MANUAL') => post('/api/despensa/salidas', { origen, items }),
  editar: (id, cambios) => api(`/api/despensa/productos/${id}`, { method: 'PATCH', body: cambios }),
  eliminar: (id) => api(`/api/despensa/productos/${id}`, { method: 'DELETE' }),
  codigo: (codigo) => api(`/api/despensa/codigo/${encodeURIComponent(codigo)}`),
};

export const compra = {
  obtener: () => api('/api/compra'),
  anadir: (nombre, cantidad = 1) => post('/api/compra/items', { nombre, cantidad }),
  editar: (id, nombre, cantidad) => api(`/api/compra/items/${id}`, { method: 'PUT', body: { nombre, cantidad } }),
  quitar: (id) => api(`/api/compra/items/${id}`, { method: 'DELETE' }),
  finalizar: (items, tienda) => post('/api/compra/finalizar', { tienda, items }),
};

export const movimientos = {
  listar: (dias = 30, tipo) => api(`/api/movimientos?dias=${dias}${tipo ? `&tipo=${tipo}` : ''}`),
  resumen: () => api('/api/movimientos/resumen'),
};

export const tickets = {
  analizar: (imagenBase64) => post('/api/tickets/analizar', { imagenBase64 }),
  /** Lo que tiene en casa, grabado ({ audioBase64 }) o escrito ({ texto }) → { texto, items }. */
  analizarDictado: (datos) => post('/api/tickets/analizar-dictado', datos),
  uso: () => api('/api/tickets/uso'),
};

export const pro = {
  planes: () => api('/api/config/planes', { auth: false }),
  /** Devuelve { url } de Stripe Checkout. */
  pagar: () => post('/api/pagos/crear-sesion'),
  cancelar: () => post('/api/pagos/cancelar'),
  gastos: (periodo = 'mes') => api(`/api/gastos?periodo=${encodeURIComponent(periodo)}`),
  receta: (mensaje) => post('/api/recetas/generar', { mensaje }),
};

/** Casa compartida: varias cuentas trabajan sobre la misma despensa y lista (y un solo cupo de tickets). */
export const hogar = {
  estado: () => api('/api/hogar'),
  invitar: () => post('/api/hogar/invitar'),
  unirse: (codigo) => post('/api/hogar/unirse', { codigo }),
  salir: () => post('/api/hogar/salir'),
  quitar: (id) => api(`/api/hogar/miembros/${id}`, { method: 'DELETE' }),
};

export const cuenta = {
  perfil: () => api('/api/cuenta/perfil'),
  pedirCodigoPassword: () => post('/api/cuenta/solicitar-cambio-password'),
  cambiarPassword: (codigo, nuevaPassword) => post('/api/cuenta/cambiar-password', { codigo, nuevaPassword }),
  alternar2fa: () => post('/api/cuenta/toggle-2fa'),
  cambiarFoto: (foto) => api('/api/cuenta/foto', { method: 'PUT', body: { foto } }),
  quitarFoto: () => api('/api/cuenta/foto', { method: 'DELETE' }),
  eliminar: () => api('/api/cuenta', { method: 'DELETE' }),
  /** Todos tus datos en JSON (derecho de acceso y portabilidad). */
  datos: () => api('/api/cuenta/datos'),
};
