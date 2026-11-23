export const UNIDADES = ['ud', 'kg', 'g', 'l', 'ml', 'paquete', 'lata', 'bote', 'botella', 'bandeja', 'docena'];

export const CATEGORIAS = [
  'Fruta y verdura', 'Carne y pescado', 'Lácteos', 'Huevos', 'Panadería', 'Despensa',
  'Conservas', 'Congelados', 'Bebidas', 'Desayuno', 'Limpieza', 'Otros',
];

const nf = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 2 });
const euro = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' });

export function cantidad(n) {
  const v = Number(n);
  return Number.isFinite(v) ? nf.format(v) : '0';
}

export function precio(n) {
  return euro.format(Number(n) || 0);
}

/** "3 l", "1 paquete", "2 paquetes". La unidad "ud" se omite. */
export function conUnidad(n, unidad) {
  const c = cantidad(n);
  if (!unidad || unidad === 'ud') return c;
  const plural = Number(n) !== 1 && /^[a-z]{4,}$/.test(unidad) && !unidad.endsWith('s') ? `${unidad}${/[aeiou]$/.test(unidad) ? 's' : 'es'}` : unidad;
  return `${c} ${plural}`;
}

const diaSemana = new Intl.DateTimeFormat('es-ES', { weekday: 'long' });
const diaMes = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'long' });
const hora = new Intl.DateTimeFormat('es-ES', { hour: '2-digit', minute: '2-digit' });

function inicioDia(d) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

/** "Hoy", "Ayer", "Lunes", "12 de noviembre" */
export function nombreDia(fecha) {
  const d = new Date(fecha);
  const dias = Math.round((inicioDia(new Date()) - inicioDia(d)) / 86400000);
  if (dias === 0) return 'Hoy';
  if (dias === 1) return 'Ayer';
  if (dias < 7) return capital(diaSemana.format(d));
  return diaMes.format(d);
}

export function horaDe(fecha) {
  return hora.format(new Date(fecha));
}

export function haceCuanto(fecha) {
  if (!fecha) return null;
  const d = new Date(fecha);
  const dias = Math.round((inicioDia(new Date()) - inicioDia(d)) / 86400000);
  if (dias === 0) return 'hoy';
  if (dias === 1) return 'ayer';
  if (dias < 7) return `hace ${dias} días`;
  if (dias < 14) return 'hace una semana';
  if (dias < 31) return `hace ${Math.round(dias / 7)} semanas`;
  return `el ${diaMes.format(d)}`;
}

/** '2027-03-05' → '5 de marzo de 2027' (sin cambiar de día por la zona horaria). */
export function fechaLarga(iso) {
  if (!iso) return '';
  const [a, m, d] = String(iso).slice(0, 10).split('-').map(Number);
  return new Date(a, m - 1, d).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
}

export function capital(s) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}

/** Normaliza para buscar sin tildes ni mayúsculas. */
export function normal(s) {
  return (s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

export function fuerzaPassword(p) {
  if (!p) return 0;
  let s = 0;
  if (p.length >= 8) s++;
  if (/[A-Z]/.test(p)) s++;
  if (/[0-9]/.test(p)) s++;
  if (/[^A-Za-z0-9]/.test(p)) s++;
  return s;
}
