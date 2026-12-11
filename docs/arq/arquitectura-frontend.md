# Arquitectura del Frontend — Sistema de Gestión de Fraternidades

Documento técnico y visual que describe la arquitectura real implementada en **`frontend_fra`** (React 19 + TypeScript + Vite 6 + MUI v7 + TanStack Query v5 + React Router v7 + PWA), incluyendo la integración segura con cookies `HttpOnly`, el motor declarativo de rutas/RBAC y el sistema multi-tema por fraternidad.

---

## 1. Stack Tecnológico

| Capa | Tecnología | Versión | Rol en la arquitectura |
| :--- | :--- | :--- | :--- |
| **Core UI** | React + TypeScript | `19.0` / `~5.7` | Interfaz declarativa tipada de extremo a extremo |
| **Bundler / Dev** | Vite + `vite-plugin-pwa` | `6.2` / `0.21` | Compilación ESM, code-splitting, Service Worker (Workbox) y proxy `/api` |
| **Design System** | Material UI (MUI) + MUI X Date Pickers | `7.0` / `8.0` | Componentes base, tema dinámico claro/oscuro y localización `esES` |
| **Estado Servidor** | TanStack Query | `5.69` | Caché HTTP, mutaciones y limpieza de estado por sesión |
| **Enrutamiento** | React Router DOM | `7.4` | Enrutamiento declarativo generado automáticamente desde los módulos |
| **Fechas** | Day.js (`es`) | `1.11` | Formateo y selectores de fecha en español |
| **Seguridad Auth** | Cookies `HttpOnly` + `credentials: 'include'` | Nativo Fetch | Cero tokens en `localStorage`, rotación de refresh con single-flight lock |

---

## 2. Vista Macro del Sistema (Contexto e Integración)

El frontend opera como una SPA/PWA que se comunica con el backend Express 5 + Prisma en Render mediante cookies `HttpOnly` y encabezado multi-tenant `x-fraternidad-id`.

```mermaid
flowchart LR
  subgraph Cliente["Navegador / Dispositivo Móvil (PWA)"]
    UI["SPA React 19 + MUI v7"]
    SW["Service Worker (Workbox PWA)"]
    Cookies["Cookie Jar del Navegador (HttpOnly)"]
    LS["localStorage (Solo preferencia light/dark)"]
  end

  subgraph DevProxy["Desarrollo Local Opcional"]
    Proxy["Vite Dev Proxy (/api)"]
  end

  subgraph Backend["Backend Express 5 + Prisma (Render HTTPS)"]
    CORS["CORS Whitelist + Guardia CSRF Origin"]
    AuthAPI["/api/auth (login, me, refresh, logout, logout-all)"]
    Mod1API["/api/modulo1-admin"]
    Mod2API["/api/modulo2-usuarios"]
    DB[("PostgreSQL (Usuarios, Membresías, RefreshTokens SHA-256)")]
  end

  UI --- SW
  UI --- LS
  UI -- "fetch credentials: include + x-fraternidad-id" --> CORS
  UI -. "Opcional si bloquean cookies 3rd-party" .-> Proxy
  Proxy -. "Same-origin /api" .-> CORS
  Cookies -. "Adjunta access_token (/api) y refresh_token (/api/auth)" .-> CORS
  CORS --> AuthAPI
  CORS --> Mod1API
  CORS --> Mod2API
  AuthAPI --> DB
  Mod1API --> DB
  Mod2API --> DB
```

### Principios de Seguridad en el Transporte
* **Sin tokens en JavaScript:** Ni `access_token` (`15m`, `Path=/api`) ni `refresh_token` (`7d`, `Path=/api/auth`) son visibles ni almacenados en `localStorage`, `sessionStorage` o RAM.
* **Estado de usuario solo en memoria React:** El perfil (`UsuarioAutenticado`) vive exclusivamente en `AuthContext` y se rehidrata con `GET /api/auth/me` al recargar.
* **Único dato persistido en `localStorage`:** `fraternidades_modo_color` (`'light' | 'dark'`). Al montar la app, `AuthProvider` elimina automáticamente cualquier clave heredada (`fraternidades_jwt_token`, `fraternidades_usuario_sesion`).

---

## 3. Árbol de Providers y Ciclo de Arranque

Punto de entrada en `src/main.tsx` y composición de contextos globales en `src/App.tsx`.

```mermaid
flowchart TD
  Root["index.html (#root + manifest.webmanifest)"] --> Main["src/main.tsx (StrictMode + createRoot)"]
  Main --> App["src/App.tsx"]
  App --> QC["QueryClientProvider (retry: 1, staleTime: 2m)"]
  QC --> ThemeP["AppThemeProvider (src/theme/ThemeContext.tsx)"]
  ThemeP --> MuiTP["MUI ThemeProvider + CssBaseline"]
  MuiTP --> LocP["LocalizationProvider (AdapterDayjs es)"]
  LocP --> AuthP["AuthProvider (src/modules/auth/context/AuthContext.tsx)"]
  AuthP --> Router["AppRouter (src/routes/AppRouter.tsx)"]

  Router --> Pub["Rutas Públicas (/iniciar-sesion -> LoginPage)"]
  Router --> Guard["RutaProtegida (Verifica sesión + allowedRoles)"]
  Guard --> Layout["MainLayout (Sidebar + Topbar + AppBreadcrumbs + Outlet)"]
  Layout --> Priv["Vistas Privadas (Nivel 0 y Nivel 1)"]
```

---

## 4. Arquitectura Modular, Capas y Encapsulamiento

El proyecto replica la organización modular del backend dentro de `src/modules/`. Cada módulo expone una **única fachada pública** (`index.ts`) y sigue un flujo unidireccional de dependencias.

```mermaid
flowchart TD
  subgraph Modulos["src/modules/ (Módulos de Dominio Independientes)"]
    subgraph MAuth["auth/"]
      A_Idx["index.ts (Fachada Pública)"]
      A_Ctx["context/AuthContext.tsx"]
      A_Pages["pages/ (LoginPage, MiPerfilPage)"]
      A_Hooks["hooks/useIniciarSesionMutation.ts"]
      A_Svc["services/auth.service.ts"]
      A_Rts["routes/authRoutes.tsx"]
    end

    subgraph MAdmin["modulo1-admin/"]
      M1_Idx["index.ts (Fachada Pública)"]
      M1_Pages["pages/ (Resumen, Fraternidades, Gestión, Formulario)"]
      M1_Comp["components/PrevisualizadorTemasSuperAdmin.tsx"]
      M1_Hooks["hooks/useIndicadoresAdminQuery.ts"]
      M1_Svc["services/modulo1Admin.service.ts"]
      M1_Rts["routes/adminRoutes.tsx"]
    end

    subgraph MUsu["modulo2-usuarios/"]
      M2_Idx["index.ts (Fachada Pública)"]
      M2_Pages["pages/ (Padrón, Aportes, Formulario)"]
      M2_Comp["components/ListaCuotasFraterno.tsx"]
      M2_Hooks["hooks/useModulo2UsuariosQueries.ts"]
      M2_Svc["services/modulo2Usuarios.service.ts"]
      M2_Rts["routes/usuariosRoutes.tsx"]
    end
  end

  subgraph Shared["src/shared/ (Capa Transversal)"]
    HTTP["api/clienteHttp.ts (Fetch + Cookies + Refresh Lock + x-fraternidad-id)"]
    UIKit["components/ui/ (Design System Categorizado)"]
    Shell["components/layout/ (MainLayout, Sidebar, Topbar)"]
    Motor["utils/motorRutas.tsx"]
    Types["types/ (roles.types.ts, rutas.types.ts)"]
  end

  subgraph Core["src/config/ y src/theme/"]
    Env["config/env.ts (.env validado)"]
    Nav["config/navigation.ts (REGISTRO_RUTAS_MODULOS)"]
    Theme["theme/ (ThemeContext, createAppTheme, themeColors)"]
  end

  A_Pages --> A_Hooks
  A_Hooks --> A_Ctx
  A_Ctx --> A_Svc
  A_Svc --> HTTP

  M1_Pages --> M1_Hooks
  M1_Pages --> M1_Comp
  M1_Hooks --> M1_Svc
  M1_Svc --> HTTP

  M2_Pages --> M2_Hooks
  M2_Pages --> M2_Comp
  M2_Hooks --> M2_Svc
  M2_Svc --> HTTP

  A_Pages --> UIKit
  M1_Pages --> UIKit
  M2_Pages --> UIKit

  A_Rts --> A_Idx
  M1_Rts --> M1_Idx
  M2_Rts --> M2_Idx

  A_Idx --> Nav
  M1_Idx --> Nav
  M2_Idx --> Nav
  Nav --> Motor
  Motor --> Shell
  HTTP --> Env
  Theme --> Env
```

### Reglas de Dependencia (`src/modules/REGLA_MODULOS.md`)
1. **Unidireccionalidad interna:** `pages/components` → `hooks` → `services` → `clienteHttp.ts`. Ninguna pantalla hace `fetch` directo.
2. **Encapsulamiento por fachada:** Desde fuera de un módulo solo se importa su raíz (ej. `@/modules/auth`), nunca subcarpetas privadas.
3. **Sin acoplamiento circular:** Los contratos compartidos (`RolUsuario`, `MapeoRutasModulo`) viven en `src/shared/types/`.

---

## 5. Flujo de Autenticación, Cookies `HttpOnly` y Rotación Single-Flight

El backend aplica **rotación estricta de `refresh_token`** con detección de reutilización (dos llamadas simultáneas a `/api/auth/refresh` revocan todas las sesiones del usuario). Para garantizar seguridad y estabilidad, `clienteHttp.ts` implementa un **lock único (`promesaRefreshEnCurso`)** combinado con un **contador de generación (`generacionRefresh`)**, y `auth.service.ts` deduplica `GET /api/auth/me` ante el doble montaje de React `StrictMode`.

```mermaid
sequenceDiagram
  autonumber
  participant U as Usuario / UI
  participant Auth as AuthContext + authService
  participant HTTP as clienteHttp.ts (Single-Flight Lock)
  participant API as Backend Express (/api/auth)

  Note over U,API: 1. Inicio de Sesión
  U->>Auth: iniciarSesion(email, password)
  Auth->>HTTP: POST /auth/login (omitirRefresh: true)
  HTTP->>API: POST /api/auth/login (credentials: include)
  API-->>HTTP: 200 OK + Set-Cookie (access_token 15m, refresh_token 7d) + { user }
  HTTP-->>Auth: Respuesta JSON { user }
  Auth->>Auth: Normaliza user + membresias aplanadas (esSuperAdmin / rol)
  Auth->>HTTP: establecerFraternidadActivaHttp(user.fraternidadId)
  Auth->>U: Sincroniza tema visual y navega a /inicio

  Note over U,API: 2. Rehidratación al Recargar (F5)
  U->>Auth: Montaje de AuthProvider (limpia localStorage heredado)
  Auth->>HTTP: GET /auth/me (deduplicado para StrictMode)
  HTTP->>API: GET /api/auth/me (envía cookie access_token)
  API-->>HTTP: 200 OK + usuario raíz con membresias anidadas
  HTTP-->>Auth: Normaliza user y restaura sesión en memoria

  Note over U,API: 3. Expiración de access_token (15m) con Peticiones Concurrentes
  par Request A
    U->>HTTP: GET /modulo1-admin/resumen (gen=0)
    HTTP->>API: Cookie access_token vencida
    API-->>HTTP: 401 Unauthorized
  and Request B
    U->>HTTP: GET /modulo2-usuarios/fraternos (gen=0)
    HTTP->>API: Cookie access_token vencida
    API-->>HTTP: 401 Unauthorized
  end

  HTTP->>HTTP: Request A adquiere promesaRefreshEnCurso (Request B espera la misma promesa)
  HTTP->>API: 1 única llamada POST /api/auth/refresh (envía refresh_token)
  API-->>HTTP: 200 OK + nuevas cookies rotadas (access_token + refresh_token)
  HTTP->>HTTP: generacionRefresh++ (gen=1) y libera lock
  HTTP->>API: Reintenta Request A y Request B con la nueva cookie
  API-->>U: 200 OK en ambas peticiones sin interrupción

  Note over U,API: 4. Cierre de Sesión o Refresh Inválido
  U->>Auth: cerrarSesion() (Topbar)
  Auth->>HTTP: POST /auth/logout
  HTTP->>API: Revoca refresh_token en PostgreSQL y limpia ambas cookies
  Auth->>Auth: setUsuario(null) + establecerFraternidadActivaHttp(null) + queryClient.clear()
  Auth->>U: Restaura tema base y navega a /iniciar-sesion
```

### Normalización de Roles y Membresías (`auth.service.ts`)
El servicio soporta de forma transparente las dos estructuras que emite el backend:
* **`POST /api/auth/login` y `POST /api/auth/refresh`:** `{ user: { ..., membresias: [{ membresiaId, fraternidadId, fraternidadNombre, fraternidadSlug, rol: "Presidente", permisos, estadoMembresia }] } }`
* **`GET /api/auth/me`:** `{ id, ..., membresias: [{ id, estado, fraternidad: { id, nombre, slug }, rol: { id, nombre, permisos } }] }`

| Condición del Backend | `usuario.rol` (RBAC Frontend) | `usuario.rolFraternidad` | Contexto Multi-Tenant |
| :--- | :--- | :--- | :--- |
| `esSuperAdmin === true` | `SUPER_ADMIN` | `null` | `x-fraternidad-id` omitido; tema base + selector de previsualización |
| `rol === "Presidente"` o `permisos.all === true` | `ADMIN_FRATERNIDAD` | `"Presidente"` | Envía `x-fraternidad-id`; aplica tema del `fraternidadSlug` |
| `rol === "Tesorero"` (`permisos.finanzas`) | `FRATERNO` (mínimo privilegio) | `"Tesorero"` | Envía `x-fraternidad-id`; conserva `permisos` para módulos futuros |
| `rol === "Guia"` (`permisos.asistencia`) | `FRATERNO` (mínimo privilegio) | `"Guia"` | Envía `x-fraternidad-id`; conserva `permisos` para módulos futuros |
| `rol === "Fraterno"` (`permisos.perfil`) | `FRATERNO` | `"Fraterno"` | Envía `x-fraternidad-id`; aplica tema del `fraternidadSlug` |

---

## 6. Motor Automático de Rutas, RBAC, Sidebar y Breadcrumbs

Toda la navegación nace de una única fuente de verdad (`REGISTRO_RUTAS_MODULOS` en `src/config/navigation.ts`) procesada por `src/shared/utils/motorRutas.tsx`. La arquitectura impone un máximo de **2 niveles jerárquicos** (**Nivel 0**: listado/raíz, **Nivel 1**: acción hija).

```mermaid
flowchart LR
  subgraph Fuentes["Mapeos Declarativos (*Routes.tsx)"]
    R1["adminRoutes.tsx"]
    R2["usuariosRoutes.tsx"]
    R3["authRoutes.tsx"]
  end

  Reg["REGISTRO_RUTAS_MODULOS (src/config/navigation.ts)"]

  subgraph Motor["src/shared/utils/motorRutas.tsx"]
    F_Router["construirRouteObjectsDesdeMapeos()"]
    F_Menu["extraerMenuDesdeMapeos()"]
    F_Bread["resolverBreadcrumbDesdeMapeo()"]
  end

  subgraph Salidas["Consumidores Automáticos"]
    AppR["AppRouter.tsx (Rutas Públicas + Privadas con RutaProtegida)"]
    Side["Sidebar.tsx (Agrupado por sección y filtrado por rol)"]
    Bread["AppBreadcrumbs.tsx (Nivel 0 -> Nivel 1 con chip de acción)"]
  end

  R1 --> Reg
  R2 --> Reg
  R3 --> Reg

  Reg --> F_Router --> AppR
  Reg --> F_Menu --> Side
  Reg --> F_Bread --> Bread
```

### Mapa Actual de Rutas y Matriz RBAC

| Ruta | Nivel | Módulo | Sección Sidebar | `SUPER_ADMIN` | `ADMIN_FRATERNIDAD` | `FRATERNO` |
| :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `/iniciar-sesion` | Pública | `auth` | — | Pública | Pública | Pública |
| `/inicio` | Nivel 0 | `modulo1-admin` | General | Sí | Sí | Sí |
| `/mi-perfil` | Nivel 0 | `auth` | General | Sí | Sí | Sí |
| `/administracion/fraternidades` | Nivel 0 | `modulo1-admin` | Administración | Sí | No | No |
| `/administracion/fraternidades/registrar` | Nivel 1 | `modulo1-admin` | — | Sí | No | No |
| `/administracion/fraternidades/actualizar/:id` | Nivel 1 | `modulo1-admin` | — | Sí | No | No |
| `/administracion/gestion` | Nivel 0 | `modulo1-admin` | Administración | Sí | Sí | No |
| `/usuarios/fraternos` | Nivel 0 | `modulo2-usuarios` | Fraternos | Sí | Sí | No |
| `/usuarios/fraternos/registrar` | Nivel 1 | `modulo2-usuarios` | — | Sí | Sí | No |
| `/usuarios/fraternos/actualizar/:id` | Nivel 1 | `modulo2-usuarios` | — | Sí | Sí | No |
| `/usuarios/aportes` | Nivel 0 | `modulo2-usuarios` | Fraternos | Sí | Sí | Sí |

---

## 7. Motor Dinámico de Temas Multi-Fraternidad

Desacopla la selección del perfil (`.env` / sesión) de la definición de paletas (`src/theme/themeColors.ts`). Actualmente soporta los perfiles `default`, `rebeldes` y `fanaticos`, cada uno con variantes calibradas `light`/`dark` y logotipos SVG propios.

```mermaid
flowchart TD
  subgraph Entradas["Entradas de Configuración y Estado"]
    P1["1. Previsualización SUPER_ADMIN (Topbar)"]
    P2["2. fraternidadSlug del Usuario (AuthContext)"]
    P3["3. VITE_THEME en .env (src/config/env.ts -> default)"]
    P4["4. Fallback Seguro ('default')"]
    Mode["Modo de Color: localStorage ('fraternidades_modo_color') o VITE_DEFAULT_COLOR_MODE"]
  end

  Resolver["ThemeContext.tsx (Resolución por Prioridad)"]
  Dict["THEME_COLORS (src/theme/themeColors.ts)"]
  Factory["createAppTheme(temaActivo, modoColor)"]

  subgraph SalidasTema["Efectos en Tiempo Real"]
    MUI["MUI ThemeProvider (paleta, tipografía Plus Jakarta Sans, esES)"]
    Logo["currentLogo (/assets/logos/tema-modo.svg)"]
    Meta["DOM: meta theme-color y document.title"]
  end

  P1 --> Resolver
  P2 --> Resolver
  P3 --> Resolver
  P4 --> Resolver
  Mode --> Resolver

  Resolver --> Dict
  Dict --> Factory
  Factory --> MUI
  Dict --> Logo
  Factory --> Meta
```

---

## 8. Sistema de Diseño UI, Layout Responsive y PWA

Todas las pantallas consumen envoltorios propios (`App*`) en `src/shared/components/ui/` para garantizar consistencia visual, accesibilidad móvil (`fontSize >= 16px` en inputs para evitar zoom en iOS, áreas táctiles `>= 44px`) y adaptación automática a modo claro/oscuro.

```mermaid
flowchart TD
  subgraph Layout["MainLayout.tsx (Mobile-First Responsive)"]
    Sidebar["Sidebar.tsx (Desktop: Drawer 268px/80px | Mobile: SwipeableDrawer)"]
    Topbar["Topbar.tsx (Perfil, Gestión, Aportes, Selector Tema SuperAdmin, Modo Luz/Oscuro, Logout)"]
    MainArea["Contenido Principal (main + safe-area-inset-bottom)"]
    MainArea --> Crumb["AppBreadcrumbs (Nivel 0 -> Nivel 1)"]
    MainArea --> Outlet["Outlet (Página Activa)"]
  end

  subgraph DesignSystem["src/shared/components/ui/ (Design System Categorizado)"]
    Form["formularios/: AppInput, AppDatePicker"]
    Act["acciones/: AppButton (estado loading)"]
    Surf["superficies/: AppCard (sombras light / bordes dark)"]
    Est["estructura/: AppBox (tokens de espaciado xs..xl)"]
    NavUI["navegacion/: AppBreadcrumbs"]
  end

  Outlet --> Form
  Outlet --> Act
  Outlet --> Surf
  Outlet --> Est
  Crumb --> NavUI
```

### Empaquetado y PWA (`vite.config.ts`)
* **Manual Chunks:** Separa `router-query` (`react-router-dom`, `@tanstack/react-query`) y `mui-pickers` (`@mui/x-date-pickers`, `dayjs`) del bundle principal para optimizar caché.
* **PWA (`vite-plugin-pwa`):** `registerType: 'autoUpdate'`, manifiesto explícito (`public/manifest.webmanifest`) y precaché Workbox de assets estáticos (`.js`, `.css`, `.html`, `.ico`, `.png`, `.svg`, `.webp`).
* **Proxy de desarrollo (`/api`):** Configurado en `vite.config.ts` hacia `https://backend-base-squn.onrender.com` para permitir pruebas same-origin cambiando `VITE_API_URL=/api` en `.env` si algún navegador bloquea cookies de terceros en local.

---

## 9. Mapa de Carpetas del Proyecto

```text
frontend_fra/
├── public/
│   ├── manifest.webmanifest          # Configuración PWA standalone
│   ├── icons/                        # Íconos Android / Apple Touch
│   └── assets/
│       ├── backgrounds/              # Fondo de pantalla de login (login-bg.webp)
│       └── logos/                    # SVGs light/dark por perfil (default, rebeldes, fanaticos)
├── docs/
│   ├── arq/
│   │   └── arquitectura-frontend.md  # Este documento
│   ├── Backend-Context-General/      # Contexto de la API y servidor MCP
│   ├── 01-arquitectura-desarrollo-ordenado.md
│   └── 02-componentizacion-y-sistema-colores.md
├── src/
│   ├── main.tsx                      # Bootstrap React 19 (StrictMode)
│   ├── App.tsx                       # Composición de Providers globales
│   ├── config/
│   │   ├── env.ts                    # Validación y freeze de variables VITE_*
│   │   └── navigation.ts             # REGISTRO_RUTAS_MODULOS + filtro RBAC
│   ├── routes/
│   │   ├── AppRouter.tsx             # Ensamblador automático de rutas
│   │   └── RutaProtegida.tsx         # Guardián de autenticación y roles
│   ├── theme/
│   │   ├── themeColors.ts            # Diccionario tipado THEME_COLORS
│   │   ├── createAppTheme.ts         # Fábrica de tema MUI v7 (esES)
│   │   └── ThemeContext.tsx          # Estado de perfil visual, logo y modo claro/oscuro
│   ├── shared/
│   │   ├── api/clienteHttp.ts        # Fetch + cookies HttpOnly + single-flight refresh + x-fraternidad-id
│   │   ├── types/                    # roles.types.ts, rutas.types.ts
│   │   ├── utils/motorRutas.tsx      # Generador de Router, Sidebar y Breadcrumbs
│   │   └── components/
│   │       ├── layout/               # MainLayout, Sidebar, Topbar
│   │       └── ui/                   # acciones, estructura, formularios, navegacion, superficies
│   └── modules/
│       ├── REGLA_MODULOS.md          # Estándar para nuevos módulos
│       ├── auth/                     # Login, Perfil, AuthContext (en memoria), authService
│       ├── modulo1-admin/            # Resumen, Fraternidades (CRUD), Gestión Directiva
│       └── modulo2-usuarios/         # Padrón de Fraternos (CRUD), Estado de Aportes
├── .env / .env.example               # Configuración de entorno (sin hexadecimales)
├── index.html                        # HTML base, fuente Plus Jakarta Sans y meta PWA
└── vite.config.ts                    # Alias @, code-splitting, VitePWA y proxy /api
```
