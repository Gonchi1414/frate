---
marp: true
theme: default
paginate: true
---

# Sistema de Componentización UI y Motor Dinámico de Colores
### Design System Categorizado (`src/shared/components/ui/`) + Multi-Tema por Fraternidad

**Objetivo:** Explicar cómo funciona la capa de componentes envoltorios reutilizables y cómo se definen, resuelven y cambian dinámicamente los colores y logotipos de cada fraternidad.

---

## 1. ¿Por qué usar un Sistema de Componentes Envoltorios (Wrapper System)?

En lugar de importar `<TextField>`, `<Card>` o `<Button>` de MUI directamente en decenas de pantallas, todas las vistas consumen nuestros componentes propios `App*`:

* **Mantenimiento desde un solo punto:** Si mañana cambia el radio de borde, la sombra o el tamaño de botones en toda la aplicación, se edita **1 archivo** y se actualiza en todos los módulos.
* **Optimización móvil garantizada:** `AppInput` fuerza fuente mínima de `1rem` (`16px`) para evitar el zoom accidental de Safari iOS y mantiene áreas táctiles cómodas (`>= 44px`).
* **Comportamientos estandarizados:** `AppButton` integra estado `loading` con spinner; `AppDatePicker` integra `dayjs` en español (`DD/MM/YYYY`).

---

## 2. Organización por Categoría de Uso (`src/shared/components/ui/`)

```text
src/shared/components/ui/
├── formularios/            # Captura y selección de datos
│   ├── AppInput.tsx        # Envuelve TextField con iconos inicio/fin y foco uniforme
│   ├── AppDatePicker.tsx   # Envuelve DatePicker de MUI X localizado en español ('es')
│   └── index.ts
├── acciones/               # Disparadores interactivos
│   ├── AppButton.tsx       # Envuelve Button con prop `loading` y textoCargando
│   └── index.ts
├── superficies/            # Contenedores con elevación o borde adaptativo
│   ├── AppCard.tsx         # Sombra suave en Modo Claro / borde sutil en Modo Oscuro
│   └── index.ts
├── estructura/             # Maquetación y espaciado consistente
│   ├── AppBox.tsx          # Envuelve Box con tokens: ninguno | xs | sm | md | lg | xl
│   └── index.ts
├── navegacion/             # Orientación jerárquica dentro del módulo
│   ├── AppBreadcrumbs.tsx  # Máximo 2 niveles (Listado -> Acción) con chip semántico
│   └── index.ts
└── index.ts                # Barril raíz para importación limpia
```

---

## 3. Cómo se Consumen los Componentes en un Módulo

Se pueden importar desde el barril general `@/shared/components/ui` o por categoría específica:

```tsx
import {
  AppBox,
  AppButton,
  AppCard,
  AppDatePicker,
  AppInput,
} from '@/shared/components/ui';

export function EjemploFormulario() {
  return (
    <AppCard titulo="Registro de Fraterno" conDivisorCabecera>
      <AppBox separacion="md" sx={{ display: 'flex', flexDirection: 'column' }}>
        <AppInput label="Nombre completo" required />
        <AppDatePicker label="Fecha de ingreso" />
        <AppButton loading={guardando} textoCargando="Guardando...">
          Confirmar Registro
        </AppButton>
      </AppBox>
    </AppCard>
  );
}
```

---

## 4. ¿Cómo Funciona la Definición de Colores? (Regla de Desacoplamiento)

La configuración visual separa estrictamente **qué perfil usar** (`.env`) de **cómo se ve ese perfil** (`themeColors.ts`):

1. **En `.env` solo existen identificadores limpios (PROHIBIDO poner `#hex`):**
   ```env
   VITE_THEME=rebeldes
   VITE_DEFAULT_COLOR_MODE=light
   ```
2. **En `src/theme/themeColors.ts` vive el diccionario tipado `THEME_COLORS`:**
   Cada clave (`default`, `rebeldes`, `fanaticos`) define:
   * `label`: Nombre legible de la fraternidad.
   * `logos`: `{ light: '/assets/logos/...-light.svg', dark: '/assets/logos/...-dark.svg' }`.
   * `light`: Paleta calibrada para fondo claro (`primary`, `secondary`, `error`, `warning`, `info`, `backgroundDefault`, `backgroundPaper`).
   * `dark`: Paleta calibrada con alto contraste para fondo oscuro.

---

## 5. Anatomía de un Perfil en `src/theme/themeColors.ts`

```ts
rebeldes: {
  label: 'Fraternidad Rebeldes',
  logos: {
    light: '/assets/logos/rebeldes-light.svg',
    dark: '/assets/logos/rebeldes-dark.svg',
  },
  light: {
    primary: '#B71C1C',
    secondary: '#B45309',
    error: '#DC2626',
    warning: '#D97706',
    info: '#0369A1',
    backgroundDefault: '#F8F5F5',
    backgroundPaper: '#FFFFFF',
  },
  dark: {
    primary: '#F87171',
    secondary: '#FBBF24',
    error: '#FB7185',
    warning: '#FCD34D',
    info: '#38BDF8',
    backgroundDefault: '#120C0E',
    backgroundPaper: '#1E1417',
  },
}
```

---

## 6. Motor Dinámico en Tiempo de Ejecución (`ThemeContext` + `createAppTheme`)

```mermaid
flowchart LR
  Env["1. Pre-Login: VITE_THEME + localStorage (light/dark)"] --> Resolver["Prioridad en ThemeContext"]
  Login["2. Post-Login: fraternidadSlug del usuario (JWT)"] --> Resolver
  SuperAdmin["3. Previsualización SUPER_ADMIN"] --> Resolver

  Resolver --> Factory["createAppTheme(temaActivo, modoColor)"]
  Factory --> MUI["MUI ThemeProvider (esES)"]
  Resolver --> Logo["currentLogo (.svg claro u oscuro)"]
  Factory --> Meta["<meta name='theme-color'> (Barra estado celular)"]
```

* **Fallback seguro:** Si `VITE_THEME` o la fraternidad del JWT no existe en `THEME_COLORS`, cae automáticamente en `'default'` sin romper la interfaz.
* **Persistencia:** El usuario puede alternar Sol/Luna antes o después de iniciar sesión y su preferencia queda guardada en `localStorage`.

---

## 7. Paso a Paso: Cómo Agregar los Colores de una Nueva Fraternidad

Para incorporar por ejemplo a la fraternidad **`soberbios`**, solo se realizan **2 pasos** sin tocar ningún componente ni pantalla:

1. **Colocar sus dos logotipos vectoriales `.svg`** en `public/assets/logos/`:
   * `soberbios-light.svg`
   * `soberbios-dark.svg`
2. **Agregar la entrada `soberbios` en `THEME_COLORS`** dentro de `src/theme/themeColors.ts` con sus variantes `light` y `dark`.

Automáticamente:
* TypeScript reconoce `'soberbios'` en `IdentificadorTema`.
* Aparece en el selector de previsualización del rol `SUPER_ADMIN`.
* Cuando un fraterno con `fraternidadSlug: "soberbios"` inicia sesión, toda la aplicación, su logotipo y la barra superior de su celular adoptan su identidad al instante.
