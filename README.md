# Blyp · frontend

**Blyp** es una aplicación web para gestionar la despensa de casa: qué comida tienes, qué se acaba y qué hay que comprar. Escanea códigos de barras, lee tickets con IA, genera recetas con lo que tienes y lleva la lista de la compra sola. Fue mi proyecto final del ciclo de Desarrollo de Aplicaciones Web y hoy está en producción en **[appblyp.com](https://appblyp.com)**.

Este repositorio es la web en React. La API está en [Blyp-Backend](https://github.com/Izan-ps/Blyp-Backend).

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![React Router](https://img.shields.io/badge/React%20Router-7-CA4245?logo=reactrouter&logoColor=white)
![Vercel](https://img.shields.io/badge/Despliegue-Vercel-000000?logo=vercel&logoColor=white)

## Qué hace

- **Despensa** con entradas por escáner de código de barras (cámara del móvil), ticket o a mano, botones −/+ con deshacer y ficha de cada producto.
- **Lista de la compra** automática (lo que baja del mínimo) más artículos a mano; se marca en el súper y al terminar todo entra en la despensa.
- **Historial** de movimientos y lo que más se gasta.
- **Gastos y recetas con IA** para el plan Pro, con pago por Stripe Checkout.
- **Cuenta:** verificación por correo, verificación en dos pasos, cambio de contraseña y borrado de cuenta.
- **Diseño adaptable** de móvil a escritorio, con tema claro y oscuro, e instalable como app (PWA, con iconos y manifiesto).

## Cómo está hecho

```mermaid
flowchart LR
    U[Navegador o móvil] --> APP[React 19 + React Router 7]
    APP --> PAGES[Páginas<br/>Despensa · Compra · Movimientos · Gastos · Recetas · Cuenta]
    PAGES --> COMP[Componentes compartidos<br/>Hoja modal · Avisos · Escáner · Lector de ticket]
    PAGES --> API[src/lib/api.js<br/>todas las llamadas]
    API -->|HTTPS + JWT| BE[Blyp backend<br/>Spring Boot]
    COMP --> ZX[ZXing<br/>lectura de códigos de barras]
```

- **Sin framework de CSS:** sistema de diseño propio con tokens para tema claro y oscuro (`src/styles/base.css`).
- **React Compiler** activado (babel-plugin-react-compiler) para evitar renders innecesarios sin memorizar a mano.
- **Una sola capa de red** (`src/lib/api.js`) y la sesión en un contexto (`src/lib/sesion.jsx`).

## Autor

Hecho por **Izan Ponce de León Sufuentes**, desarrollador IBM i y full stack. [LinkedIn](https://www.linkedin.com/in/izan-ponce-de-leon-sufuentess/) · [GitHub](https://github.com/Izan-ps)

---

## Documentación técnica

Despensa con entradas y salidas de alimentos y lista de la compra automática + manual.
React 19 + Vite, CSS propio (sin framework), `lucide-react` y `@zxing/browser` para el escáner.

### Arrancar

```bash
npm install
npm run dev        # http://localhost:5173 (el backend en http://localhost:8080)
npm run build
```

`VITE_API_URL` apunta al backend (por defecto `http://localhost:8080`).

### Pantallas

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

### Tamaños de pantalla

- ≥ 1100 px: barra lateral completa
- 700–1099 px (tablet): barra lateral compacta
- < 700 px (móvil): barra superior + 5 pestañas abajo (Cuenta en el avatar)

### Estructura

- `src/lib/api.js` — todas las llamadas al backend
- `src/lib/sesion.jsx` — sesión (JWT en `localStorage`)
- `src/components/` — piezas compartidas (Hoja modal, Avisos, Escáner, Lector de ticket…)
- `src/styles/base.css` — tokens de diseño (claro y oscuro) y controles
