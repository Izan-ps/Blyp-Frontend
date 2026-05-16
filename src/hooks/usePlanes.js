import { useState, useEffect } from 'react';

const API = import.meta.env.VITE_API_URL ?? 'http://localhost:8080';

let cache = null;

export function usePlanes() {
  const [planes, setPlanes] = useState(cache ?? { user: { ticketsMes: 2 }, pro: { ticketsMes: 4 } });

  useEffect(() => {
    if (cache) return;
    fetch(`${API}/api/config/planes`)
      .then(r => r.json())
      .then(data => { cache = data; setPlanes(data); })
      .catch(() => {});
  }, []);

  return planes;
}
