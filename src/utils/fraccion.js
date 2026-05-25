const FRACCIONES = [
  [0.5,   '1/2'],
  [0.25,  '1/4'],
  [0.75,  '3/4'],
  [0.333, '1/3'],
  [0.667, '2/3'],
  [0.125, '1/8'],
  [0.375, '3/8'],
  [0.625, '5/8'],
  [0.875, '7/8'],
];

export function formatCantidad(val) {
  const v = parseFloat(val);
  if (isNaN(v)) return '0';
  const whole = Math.floor(v);
  const frac  = Math.round((v - whole) * 1000) / 1000;
  const match = FRACCIONES.find(([d]) => Math.abs(frac - d) < 0.02);
  if (!match || Math.abs(frac) < 0.01) return String(whole);
  return whole === 0 ? match[1] : `${whole} ${match[1]}`;
}

export function parseCantidad(str) {
  str = String(str).trim();
  if (/^\d+\s+\d+\/\d+$/.test(str)) {
    const [whole, frac] = str.split(/\s+/);
    const [num, den]    = frac.split('/');
    return parseInt(whole) + parseInt(num) / parseInt(den);
  }
  if (/^\d+\/\d+$/.test(str)) {
    const [num, den] = str.split('/');
    return parseInt(num) / parseInt(den);
  }
  return parseFloat(str) || 0;
}
