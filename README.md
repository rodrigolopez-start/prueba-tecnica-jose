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
- [ ] **Fase 2:** modelos y servicios (`CharacterService`, `FavoritesService`)
- [ ] **Fase 3:** componentes compartidos (tarjeta, loader, estado vacío)
- [ ] **Fase 4:** vistas de listado, detalle, favoritos y routing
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
└── app.ts               # Componente raíz
```

## Decisiones técnicas

- **Angular 20 en lugar de Angular 19:** la prueba pide Angular 19 o superior. Al ser un proyecto nuevo sin dependencias legacy, usamos la versión estable más reciente de la línea 20 para aprovechar las mejoras de rendimiento, la evolución de Signals y las optimizaciones del compilador. Solo elegiríamos Angular 19 si alguna librería externa necesaria no tuviera soporte para la v20.
- **Standalone Components:** es el modelo actual de Angular; reduce el boilerplate de `NgModule`, simplifica el Lazy Loading por componente (`loadComponent`) y mejora el tree-shaking.
- **Organización `core` / `shared` / `features`:** separa lógica de dominio y servicios globales (`core`), UI reutilizable sin dependencia de una vista (`shared`) y pantallas de negocio (`features`), facilitando el lazy loading y el mantenimiento.
- **SCSS sin framework de utilidades:** el alcance de la UI es acotado; SCSS con variables y componentes encapsulados resuelve el diseño responsive sin sumar dependencias innecesarias.
- **TypeScript estricto:** activado por defecto en el scaffold, ayuda a detectar errores en el mapeo de las respuestas de la API en tiempo de compilación.

## Docker

Pendiente de completar en la Fase 5 (Dockerfile multi-stage con Node + Nginx y `nginx.conf` para SPA routing).
