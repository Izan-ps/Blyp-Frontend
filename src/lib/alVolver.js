import { useEffect } from 'react';

/**
 * Vuelve a cargar los datos al volver a la app y cada 30 s mientras está a la vista, para ver lo que
 * han cambiado las demás personas de la casa (despensa y lista compartidas) sin tener que recargar.
 */
export function useAlVolver(cargar, cada = 30000) {
  useEffect(() => {
    const visible = () => document.visibilityState === 'visible';
    const alCambiar = () => { if (visible()) cargar(); };
    document.addEventListener('visibilitychange', alCambiar);
    const reloj = setInterval(() => { if (visible()) cargar(); }, cada);
    return () => { document.removeEventListener('visibilitychange', alCambiar); clearInterval(reloj); };
  }, [cargar, cada]);
}
