# FuerzaFit · Reserva de clases

SPA client-side para reservar clases en la sede San Isidro de FuerzaFit. Es el proyecto final de Desarrollo de Entornos Web.

**Stack:** React 19.3, Vite 8.4, TypeScript 7.1 (strict), Tailwind CSS 4.3 (configuración CSS-first con `@theme`), react-router 8.5 en modo declarativo, Vitest 5, class-variance-authority y lucide-react. Fuentes Geist y Geist Mono.

## Requisitos

- Node.js 20.19 o superior (probado con Node 24)
- pnpm 12.29.0. Si no lo tienes: `corepack enable`; corepack descarga la versión fijada en `packageManager` de `package.json`.

## Pasos

```bash
pnpm install      # instala dependencias
pnpm dev          # servidor de desarrollo en http://localhost:5173
```

Otros scripts:

| Comando | Qué hace |
| --- | --- |
| `pnpm typecheck` | `tsc` en modo strict, sin emitir archivos |
| `pnpm test` | Tests de comportamiento con Vitest: `reserve`, reducer, `parseBooking`, `parseFilters` y precios |
| `pnpm build` | Typecheck y build de producción en `dist/` |
| `pnpm preview` | Sirve `dist/` para revisarlo |

## Rutas

| Ruta | Vista |
| --- | --- |
| `/` | Inicio: hero, próximas sesiones con cupos en vivo, "desde S/ 25", sede y 3 pasos |
| `/planes` | Pricing de 3 niveles (Plus en oscuro), toggle Mensual / Larga duración y planes especiales |
| `/clases` | Búsqueda facetada: sede, disciplinas, nivel, día y texto. Los filtros van en la URL, p. ej. `/clases?disciplina=yoga&dia=lun` |
| `/clases/:id` | Reserva en 2 pasos con resumen de la clase. Si el id no es válido o no existe, muestra "Clase no encontrada" |
| `*` | 404 |

## Estado en memoria

No hay backend. El inventario de cupos vive en un store de React (`useReducer` + Context) que arranca con los datos de `src/data.ts`.

- Las reservas se reflejan al instante en `/clases` y en Inicio mientras navegas, porque la navegación es client-side.
- **Al recargar la página, o al abrir una URL directamente, el estado vuelve al seed.** Se pierden las reservas hechas y las dos sesiones de Pilates vuelven a estar llenas.
- Los filtros de `/clases` sí sobreviven a la recarga, porque viven en la URL y no en el store.

## Nota sobre BrowserRouter y HashRouter

La app usa `BrowserRouter`, con URLs limpias como `/clases/ses-3`. Para eso el servidor tiene que responder `index.html` en cualquier ruta:

- `pnpm dev` y `pnpm preview` ya lo hacen.
- Algunos hostings estáticos no lo hacen, como GitHub Pages o abrir `dist/index.html` desde el disco. Ahí, recargar `/clases` da 404 del servidor.

En ese caso tienes dos opciones:

1. Configurar el fallback del hosting: `_redirects` en Netlify, `rewrites` en Vercel o `404.html` en Pages.
2. Cambiar a `HashRouter` en `src/main.tsx`:

   ```tsx
   import { HashRouter } from 'react-router'
   // …
   <HashRouter useTransitions={false}>
     <StoreProvider>
       <App />
     </StoreProvider>
   </HashRouter>
   ```

   Las URLs pasan a ser `/#/clases?disciplina=yoga` y funcionan en cualquier hosting sin configurar nada. Para servir desde una subcarpeta, agrega también `base: './'` en `vite.config.ts`.

## Diseño

`DESIGN.md` explica el modelo de dominio, las dos alternativas que consideré y por qué elegí la actual.
