# Blyp · frontend

Despensa con entradas y salidas de alimentos y lista de la compra automática + manual.
React 19 + Vite, CSS propio (sin framework), `lucide-react` y `@zxing/browser` para el escáner.

## Arrancar

```bash
npm install
npm run dev        # http://localhost:5173 (el backend en http://localhost:8080)
npm run build
```

`VITE_API_URL` apunta al backend (por defecto `http://localhost:8080`).

## Pantallas

| Ruta | Qué hace |
|------|----------|
| `/` | Portada pública |
| `/entrar`, `/registro`, `/verificar`, `/verificar-2fa` | Acceso |
| `/despensa` | Inventario. Entradas (escáner, ticket, a mano), salidas (lista, escáner), botones −/+ con deshacer, ficha de cada producto con mínimo/ideal |
| `/compra` | Lista automática (lo que baja del mínimo) + artículos a mano. Se marca en el súper y al terminar entra en la despensa |
| `/movimientos` | Historial de entradas, salidas y correcciones, y lo que más se gasta |
| `/gastos` | **Pro.** Lo gastado en comida por mes/año, categoría y tienda |
| `/recetas` | **Pro.** Recetas con IA a partir de la despensa |
| `/pro` | Planes y pago con Stripe Checkout (vuelve a `/pro?ok=1`) |
| `/cuenta` | Perfil, plan (cancelar Pro), contraseña, verificación en dos pasos, borrar cuenta |
| `/privacidad`, `/terminos`, `/cookies` | Textos legales |

Las rutas en inglés de la versión anterior redirigen a las nuevas.

## Tamaños de pantalla

- ≥ 1100 px: barra lateral completa
- 700–1099 px (tablet): barra lateral compacta
- < 700 px (móvil): barra superior + 5 pestañas abajo (Cuenta en el avatar)

## Estructura

- `src/lib/api.js` — todas las llamadas al backend
- `src/lib/sesion.jsx` — sesión (JWT en `localStorage`)
- `src/components/` — piezas compartidas (Hoja modal, Avisos, Escáner, Lector de ticket…)
- `src/styles/base.css` — tokens de diseño (claro y oscuro) y controles
