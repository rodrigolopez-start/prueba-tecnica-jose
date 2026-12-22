# Rick and Morty Explorer

Aplicación web desarrollada en **Angular 20** para explorar personajes de la serie Rick and Morty consumiendo la [API pública oficial](https://rickandmortyapi.com/documentation).

## Stack

- Angular 20 (Standalone Components, control flow `@if` / `@for`)
- TypeScript en modo estricto
- `HttpClient` + RxJS
- Angular Signals
- Angular Router con Lazy Loading (`loadComponent`)
- SCSS con diseño responsive

## Estado del proyecto

El desarrollo se organiza por fases:

- [x] **Fase 1:** inicialización del proyecto y estructura de carpetas
- [x] **Fase 2:** modelos y servicios (`CharacterService`, `FavoritesService`)
- [x] **Fase 3:** componentes compartidos (tarjeta, loader, estado vacío)
- [x] **Fase 4:** vistas de listado, detalle, favoritos y routing
- [ ] **Fase 5:** pruebas unitarias, Docker y documentación final

## Instalación y ejecución local

Requisitos: Node.js 20.19+ o 22.12+ y npm.

```bash
npm install
npm start
```

La aplicación queda disponible en `http://localhost:4200`.

## Pruebas

```bash
npm test
```

## Build de producción

```bash
npm run build
```

El resultado se genera en `dist/rick-and-morty-explorer/browser`.

## Estructura del proyecto

```text
src/app/
├── core/
│   ├── models/          # Interfaces del dominio y respuestas de la API
│   └── services/        # CharacterService y FavoritesService
├── shared/
│   └── components/      # Componentes reutilizables (card, loader, empty state...)
├── features/
│   ├── characters/      # Listado, búsqueda, filtros y paginación
│   ├── character-detail/# Vista de detalle (/character/:id)
│   └── favorites/       # Sección de favoritos (/favorites)
├── app.routes.ts        # Rutas con Lazy Loading (loadComponent)
├── app.config.ts        # Providers de la aplicación
└── app.ts               # Componente raíz (header, navegación, outlet y footer)
```

## Rutas

| Ruta | Vista |
| --- | --- |
| `/characters` | Listado, búsqueda, filtro por estado y paginación (ruta inicial) |
| `/character/:id` | Detalle del personaje |
| `/favorites` | Personajes guardados como favoritos |

## Decisiones técnicas

- **Angular 20 en lugar de Angular 19:** la prueba pide Angular 19 o superior. Al ser un proyecto nuevo sin dependencias legacy, usamos la versión estable más reciente de la línea 20 para aprovechar las mejoras de rendimiento, la evolución de Signals y las optimizaciones del compilador. Solo elegiríamos Angular 19 si alguna librería externa necesaria no tuviera soporte para la v20.
- **Standalone Components:** es el modelo actual de Angular; reduce el boilerplate de `NgModule`, simplifica el Lazy Loading por componente (`loadComponent`) y mejora el tree-shaking.
- **Organización `core` / `shared` / `features`:** separa lógica de dominio y servicios globales (`core`), UI reutilizable sin dependencia de una vista (`shared`) y pantallas de negocio (`features`), facilitando el lazy loading y el mantenimiento.
- **SCSS sin framework de utilidades:** el alcance de la UI es acotado; SCSS con variables y componentes encapsulados resuelve el diseño responsive sin sumar dependencias innecesarias.
- **TypeScript estricto:** activado por defecto en el scaffold, ayuda a detectar errores en el mapeo de las respuestas de la API en tiempo de compilación.
- **`CharacterService` con `HttpParams` y normalización del 404:** los filtros (`page`, `name`, `status`) se agregan solo si tienen valor. La API de Rick and Morty responde `404` cuando una búsqueda no tiene resultados; el servicio lo convierte en una página vacía (`results: []`, `pages: 0`) para que la UI muestre un estado vacío y no un error. Otros errores (red, 5xx) se propagan para mostrar el estado de error.
- **`FavoritesService` con Signals y `localStorage`:** la lista de favoritos es un `signal` de solo lectura expuesto hacia afuera, con un `computed` para el contador. Cada mutación valida duplicados por `id` antes de agregar, actualiza el signal y persiste el arreglo en `localStorage`; al iniciar, tolera datos corruptos o ausentes. Se sincroniza de forma síncrona en el método de guardado para que el estado y el almacenamiento no queden desfasados.
- **`provideHttpClient()` a nivel raíz:** se registra en `app.config.ts` el proveedor funcional de `HttpClient`, coherente con el bootstrap standalone y sin `HttpClientModule`.
- **Componentes compartidos presentacionales:** `CharacterCard` recibe el personaje y el estado de favorito por `input()` y emite la acción por `output()`, sin inyectar servicios. Así la misma tarjeta sirve para el listado y para favoritos, y el estado sigue teniendo un único dueño (`FavoritesService` vía la vista). `Loader` y `EmptyState` cubren carga, vacío y error con `@if` y proyección de contenido para acciones opcionales.
- **Tema visual con tokens CSS:** variables en `styles.scss` para color, tipografía, radios y sombra; fondo oscuro con acentos verde portal, tipografía *Fredoka* para títulos y *Nunito Sans* para texto. Los estados `Alive`/`Dead`/`unknown` se diferencian por color y texto (no solo color), y se respeta `prefers-reduced-motion`.
- **Búsqueda optimizada con RxJS:** el input del buscador alimenta un `Subject` que pasa por `debounceTime(400)` (espera a que el usuario deje de escribir) y `distinctUntilChanged()` (no repite la misma consulta). Las consultas se disparan con un `Subject<CharacterQuery>` que usa `switchMap`, cancelando la petición anterior si llega una nueva búsqueda, filtro o página. Cambiar búsqueda o estado vuelve a la página 1.
- **Estados de UI explícitos:** el listado distingue carga (`Loader`), error real de red/servidor (estado con botón Reintentar), resultado vacío (el `404` normalizado del servicio o `results: []`) y datos. El detalle distingue `404`/id inválido ("Personaje no encontrado") de un error general.
- **Lazy loading verificado en el build:** `loadComponent` genera chunks separados para `characters`, `character-detail` y `favorites`, manteniendo el bundle inicial en ~285 kB (81 kB transferidos).
- **Favoritos compartidos entre vistas:** la tarjeta emite el evento de favorito y cada vista llama a `FavoritesService.toggle/remove`; el header refleja el contador con un `computed` del servicio.

## Docker

Pendiente de completar en la Fase 5 (Dockerfile multi-stage con Node + Nginx y `nginx.conf` para SPA routing).
