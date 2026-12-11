---
marp: true
theme: default
paginate: true
---

# Arquitectura Frontend Escalable y Desarrollo Ordenado
### React 19 + TypeScript + MUI v7 + PWA Multi-Fraternidad

**Objetivo:** Comprender las decisiones de ingeniería, reglas modulares y automatizaciones que mantienen el código limpio, predecible y fácil de escalar en equipo.

---

## 1. ¿Qué problemas evita esta arquitectura?

En proyectos React tradicionales sin reglas claras suelen aparecer 4 cuellos de botella:

1. **Desconexión con el Backend:** Nombres de carpetas en frontend que no coinciden con los módulos de la API.
2. **Lógica mezclada en las pantallas:** Componentes visuales haciendo `fetch`, transformando JWT y manejando caché al mismo tiempo.
3. **Código repetitivo al crear rutas:** Tener que registrar la misma ruta manualmente en el Router, en el Sidebar, en los guards de roles y en los Breadcrumbs.
4. **Inconsistencia visual y móvil:** Estilos distintos en cada formulario y problemas de instalación/usabilidad en celulares.

---

## 2. Modularización Espejo 1:1 con el Backend (`src/modules/`)

El frontend replica **exactamente** la división modular del backend en Express + Prisma:

```mermaid
flowchart LR
  subgraph Backend["Backend (Express + Prisma)"]
    B1["/api/auth"]
    B2["/api/modulo1-admin"]
    B3["/api/modulo2-usuarios"]
  end

  subgraph Frontend["Frontend (src/modules/)"]
    F1["src/modules/auth/"]
    F2["src/modules/modulo1-admin/"]
    F3["src/modules/modulo2-usuarios/"]
  end

  B1 <--> F1
  B2 <--> F2
  B3 <--> F3
```

* Si en el backend se agrega `modulo3-finanzas`, en el frontend nace `src/modules/modulo3-finanzas/` con la misma plantilla.

---

## 3. Anatomía Estandarizada de Cada Módulo

Todo módulo dentro de `src/modules/<modulo>/` cumple la misma regla interna de carpetas (`REGLA_MODULOS.md`):

```text
src/modules/modulo2-usuarios/
├── types/                  # 1. Interfaces TypeScript y DTOs del dominio
├── services/               # 2. Peticiones HTTP puras (sin código React)
├── hooks/                  # 3. TanStack Query (useQuery / useMutation)
├── components/             # 4. Piezas visuales exclusivas del módulo
├── pages/                  # 5. Pantallas completas (Nivel 0 y Nivel 1)
├── routes/
│   └── usuariosRoutes.tsx  # 6. Mapeo único de rutas, roles y acciones
└── index.ts                # 7. Fachada Pública (único punto de acceso externo)
```

---

## 4. Flujo Unidireccional y Regla de Encapsulamiento

```mermaid
flowchart TD
  Pages["pages/ y components/"] --> Hooks["hooks/ (TanStack Query)"]
  Hooks --> Services["services/ (*.service.ts)"]
  Services --> Http["shared/api/clienteHttp.ts (Inyección JWT)"]
  Pages --> SharedUI["shared/components/ui/ (Design System)"]
```

* **Prohibido saltar capas:** Ninguna página llama a `fetch` o `services/` directamente.
* **Puerta única (`index.ts`):** Desde fuera de un módulo solo se importa desde su raíz (`@/modules/auth`), **nunca** desde subcarpetas privadas.
* **Sin dependencias circulares:** Los tipos transversales como `RolUsuario` viven en `src/shared/types/`.

---

## 5. Automatización de Rutas, Sidebar y Breadcrumbs (2 Niveles)

Cada módulo declara un solo archivo `<palabra>Routes.tsx` (ej. `usuariosRoutes.tsx`, `adminRoutes.tsx`) con jerarquía máxima de **2 niveles**:

* **Nivel 0 (Listado / Raíz):** Define `ruta`, `titulo`, `icono`, `seccionMenu`, `mostrarEnMenu` y `allowedRoles`.
* **Nivel 1 (Acciones hijas):** Define `accion` (`registrar`, `actualizar`, `detalle`, `configurar`) y `subruta` (ej. `actualizar/:id`), heredando los permisos del Nivel 0.

```ts
// En src/config/navigation.ts basta registrar el módulo en 1 línea:
export const REGISTRO_RUTAS_MODULOS = [
  adminRoutes,
  usuariosRoutes,
  authRoutes,
];
```

Con esa única línea se configuran **automáticamente**:
1. El **Sidebar** filtrado por rol del usuario.
2. El **AppRouter** con `<RutaProtegida>` en Nivel 0 y Nivel 1.
3. El componente **AppBreadcrumbs** con botón de retorno y chip de acción.

---

## 6. Configuración Limpia (`.env`) y Experiencia Móvil (PWA)

* **Entorno validado (`src/config/env.ts`):** Valida variables al arrancar con *fallbacks* seguros y sin acoplar colores hexadecimales en `.env`.
* **Mobile-First 100% Responsive (`MainLayout.tsx`):**
  * En escritorio (`md+`): `Drawer` lateral permanente y colapsable.
  * En móvil (`xs-sm`): `SwipeableDrawer` deslizable con gestos táctiles y prevención de zoom accidental en inputs.
* **Instalable como App Nativa (PWA):** Configurado con `manifest.webmanifest` (`standalone`, `portrait`), íconos PNG para Android/iOS, Service Worker (`vite-plugin-pwa`) y barra de estado móvil sincronizada en vivo.

---

## 7. Resumen: Cómo Crear un Nuevo Módulo en 4 Pasos

1. **Crear carpeta:** `src/modules/modulo3-<nombre>/` respetando las subcarpetas estándar (`types`, `services`, `hooks`, `components`, `pages`, `routes`, `index.ts`).
2. **Construir vistas:** Usar los componentes categorizados de `@/shared/components/ui`.
3. **Declarar mapeo:** Crear `routes/<palabra>Routes.tsx` con sus rutas Nivel 0 y acciones Nivel 1, y exportarlo en `index.ts`.
4. **Registrar en 1 línea:** Añadir `<palabra>Routes` a `REGISTRO_RUTAS_MODULOS` en `src/config/navigation.ts`.
