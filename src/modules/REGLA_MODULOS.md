# Regla General de Arquitectura Modular (`src/modules/`)

Esta carpeta espeja **1 a 1** la modularización del backend en Express + Prisma (`auth`, `modulo1-admin`, `modulo2-usuarios`, etc.) y automatiza el registro de rutas, menú lateral y *breadcrumbs* desde una única definición por módulo.

---

## 1. Espejo Directo con el Backend y Convención `<descripcion>Routes.tsx`

Cada módulo tiene un archivo de rutas nombrado con **una sola palabra descriptiva del módulo + `Routes.tsx`**:

| Módulo en Backend | Carpeta en Frontend | Archivo de Mapeo de Rutas | Prefijo API |
| :--- | :--- | :--- | :--- |
| `auth` | `src/modules/auth/` | `routes/authRoutes.tsx` | `/auth/*` |
| `modulo1-admin` | `src/modules/modulo1-admin/` | `routes/adminRoutes.tsx` | `/modulo1-admin/*` |
| `modulo2-usuarios` | `src/modules/modulo2-usuarios/` | `routes/usuariosRoutes.tsx` | `/modulo2-usuarios/*` |
| `modulo3-finanzas` *(ej.)* | `src/modules/modulo3-finanzas/` | `routes/finanzasRoutes.tsx` | `/modulo3-finanzas/*` |

---

## 2. Anatomía Obligatoria de Cada Módulo

```text
src/modules/<nombre-modulo>/
├── types/                  # 1. Contratos TypeScript y DTOs del backend
├── utils/                  # 2. (Opcional) Funciones puras auxiliares del módulo
├── services/               # 3. Llamadas HTTP puras (`peticionHttp`), sin lógica React
├── context/                # 4. (Opcional) Estado contextual del módulo
├── hooks/                  # 5. Queries y Mutations de TanStack Query
├── components/             # 6. Componentes UI propios del módulo
├── pages/                  # 7. Pantallas de Nivel 0 (listados) y Nivel 1 (acciones)
├── routes/
│   └── <palabra>Routes.tsx # 8. Mapeo declarativo único (Nivel 0 + Acciones Nivel 1)
└── index.ts                # 9. FACHADA PÚBLICA: exporta `<palabra>Routes` y tipos públicos
```

---

## 3. Regla de Rutas y Breadcrumbs (Máximo 2 Niveles)

El objeto `MapeoRutasModulo` dentro de `<palabra>Routes.tsx` es la **única fuente de verdad** del módulo y limita la jerarquía a **máximo 2 niveles**:

* **Nivel 0 (`rutas[]`):** Representa el listado o pantalla principal del recurso (ej. `/usuarios/fraternos` → `"Padrón de Fraternos"`).
  * Si define `mostrarEnMenu: true` e `icono`, aparece **automáticamente** en el `Sidebar` filtrado por `allowedRoles`.
* **Nivel 1 (`acciones[]` dentro de cada Nivel 0):** Representa acciones concretas sobre el recurso (`accion: 'registrar' | 'actualizar' | 'detalle' | 'configurar'`), por ejemplo:
  * `subruta: 'registrar'` → `/usuarios/fraternos/registrar` (`"Registrar Fraterno"`)
  * `subruta: 'actualizar/:id'` → `/usuarios/fraternos/actualizar/:id` (`"Actualizar Fraterno"`)
  * Hereda automáticamente `allowedRoles` del Nivel 0 (salvo que especifique roles más estrictos) y alimenta `AppBreadcrumbs` mostrando `Nivel 0 > Nivel 1` junto al chip semántico de la acción.

---

## 4. Cómo Integrar un Nuevo Módulo en 1 Solo Paso Global

Una vez creado `src/modules/modulo3-finanzas/` y exportado `finanzasRoutes` en su `index.ts`, **solo debes agregarlo al arreglo `REGISTRO_RUTAS_MODULOS` en `src/config/navigation.ts`**:

```ts
export const REGISTRO_RUTAS_MODULOS: ReadonlyArray<MapeoRutasModulo> = [
  adminRoutes,
  usuariosRoutes,
  finanzasRoutes, // <-- ¡Listo! Conecta Sidebar, AppRouter y AppBreadcrumbs automáticamente
  authRoutes,
];
```

No es necesario escribir código repetitivo ni tocar `AppRouter.tsx`, `Sidebar.tsx` ni `MainLayout.tsx`.
