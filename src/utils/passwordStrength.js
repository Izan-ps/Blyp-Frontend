export function getPasswordStrength(pwd) {
  if (!pwd) return 0;
  let s = 0;
  if (pwd.length >= 8)            s++;
  if (/[A-Z]/.test(pwd))          s++;
  if (/[0-9]/.test(pwd))          s++;
  if (/[^A-Za-z0-9]/.test(pwd))   s++;
  return s;
}

export const STRENGTH_LABEL = ['', 'Débil', 'Regular', 'Buena', 'Fuerte'];
export const STRENGTH_COLOR = ['', '#e74c3c', '#e67e22', '#c9a227', '#4a7c59'];
