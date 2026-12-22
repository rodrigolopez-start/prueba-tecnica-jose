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
- [x] **Fase 5:** pruebas unitarias, Docker y documentación final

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

Para ejecutarlas una sola vez en modo headless (CI o terminal sin navegador visible):

```bash
npx ng test --watch=false --browsers=ChromeHeadless
```

Cobertura actual (Jasmine + Karma, 15 specs):

- `FavoritesService`: lista vacía inicial, alta con persistencia en `localStorage`, prevención de duplicados por `id`, baja, `toggle`, carga desde storage existente, JSON corrupto y entradas inválidas.
- `CharacterService` con `HttpTestingController`: envío de `page`, `name` (con `trim`) y `status`; omisión de parámetros vacíos; `404` normalizado a página vacía; propagación de errores no-404; obtención de un personaje por `id`.
- `App`: creación del componente y render de marca y navegación.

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

En la raíz del repositorio también están `Dockerfile`, `.dockerignore` y `nginx.conf` para la ejecución en contenedor.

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
- **Tests de servicios sin red real:** `CharacterService` se prueba con `provideHttpClientTesting()` y `HttpTestingController`, verificando URL, método y query params y simulando respuestas con `flush` (incluido el `404`). `FavoritesService` no tiene dependencias inyectadas, así que se instancia directo y se limpia `localStorage` en cada test para evitar interferencias.
- **Dockerfile multi-stage:** la etapa de build usa `node:22-alpine` con `npm ci` (instalación reproducible desde el lockfile) y compila con `npm run build`; la etapa final usa `nginx:1.27-alpine` y copia solo los archivos estáticos. La imagen final no incluye Node, `node_modules` ni código fuente.
- **Nginx para SPA:** `try_files $uri $uri/ /index.html;` devuelve `index.html` en rutas como `/character/1` para que Angular Router las resuelva al refrescar o entrar por URL directa. Los assets con hash se cachean 30 días y `index.html` se sirve con `no-cache` para no quedar pegado a una versión vieja. Además se habilita gzip para texto, JS, JSON y SVG.

## Docker

La aplicación se puede ejecutar sin instalar Node ni Angular, usando solo Docker. La imagen compila el proyecto en una etapa con Node y sirve los archivos estáticos con Nginx.

### 1. Instalar Docker

- **Windows y macOS:** descargar e instalar [Docker Desktop](https://www.docker.com/products/docker-desktop/). En Windows, Docker Desktop usa WSL 2; si lo pide, habilitar la virtualización y reiniciar.
- **Linux:** instalar [Docker Engine](https://docs.docker.com/engine/install/) y asegurarse de que el servicio esté iniciado (`sudo systemctl start docker`).
- En Windows y macOS, **abrir Docker Desktop y esperar a que el motor termine de iniciar** antes de ejecutar cualquier comando.

Verificar que Docker responde:

```bash
docker --version
docker info
```

Si `docker info` muestra un error de conexión al daemon, Docker Desktop todavía no terminó de iniciar (o el servicio de Docker Engine está detenido).

### 2. Obtener el código

```bash
git clone https://github.com/rodrigolopez-start/prueba-tecnica-jose.git
cd prueba-tecnica-jose
git switch feat/rick-and-morty-explorer
```

### 3. Construir la imagen

Desde la raíz del proyecto (donde está el `Dockerfile`):

```bash
docker build -t rick-and-morty-explorer .
```

La primera vez descarga las imágenes base de Node y Nginx y las dependencias de npm, por lo que puede tardar unos minutos. Los builds siguientes reutilizan la caché de capas.

### 4. Ejecutar el contenedor

En primer plano (los logs de Nginx se ven en la terminal y se detiene con `Ctrl+C`):

```bash
docker run --rm -p 8080:80 rick-and-morty-explorer
```

O en segundo plano:

```bash
docker run -d --name rick-and-morty-explorer -p 8080:80 rick-and-morty-explorer
docker logs -f rick-and-morty-explorer
```

El parámetro `-p 8080:80` publica el puerto 80 del contenedor en el `8080` de la máquina local.

### 5. Abrir la aplicación

Navegar a `http://localhost:8080`.

Comprobaciones rápidas:

- Entrar directo a `http://localhost:8080/characters`, `http://localhost:8080/character/1` y `http://localhost:8080/favorites`, y refrescar en cada una: Nginx debe devolver la SPA (sin 404) y Angular Router resuelve la ruta.
- Probar búsqueda, filtro por estado y paginación (requiere acceso a internet desde el navegador para consumir `rickandmortyapi.com`).
- Agregar un favorito y recargar: debe persistir en `localStorage`.

### 6. Detener y limpiar

Si se ejecutó en segundo plano:

```bash
docker stop rick-and-morty-explorer
docker rm rick-and-morty-explorer
```

Si se ejecutó con `--rm` en primer plano, alcanza con `Ctrl+C`; el contenedor se elimina solo.

### Problemas comunes

- **El puerto 8080 está ocupado:** usar otro puerto local, por ejemplo `docker run --rm -p 8081:80 rick-and-morty-explorer` y abrir `http://localhost:8081`.
- **`Cannot connect to the Docker daemon`:** abrir Docker Desktop (o iniciar el servicio de Docker) y esperar a que termine de arrancar.
- **Cambios en el código que no se reflejan:** volver a construir la imagen con `docker build -t rick-and-morty-explorer .` y ejecutar un contenedor nuevo; los contenedores no toman cambios del código local automáticamente.
- **Ver contenedores activos:** `docker ps`.
