/** Marca de Blyp: monograma + nombre. */
export function Monograma({ size = 26 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="var(--ink)" />
      <rect x="8.5" y="6" width="4" height="20" rx="2" fill="var(--bg)" />
      <circle cx="17" cy="19.2" r="5.4" fill="none" stroke="var(--bg)" strokeWidth="3.6" />
      <circle cx="24.2" cy="8.6" r="2.4" fill="#A8A646" />
    </svg>
  );
}

export default function Logo({ size = 26 }) {
  return (
    <span className="logo">
      <Monograma size={size} />
      <span className="logo__texto">blyp</span>
    </span>
  );
}
