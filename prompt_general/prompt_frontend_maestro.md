# Prompt de Arquitectura Frontend: React + TypeScript + MUI v7 + PWA

Actúa como un **Arquitecto de Software Senior** especializado en Frontend con React, TypeScript, Material UI (MUI) y desarrollo de Aplicaciones Web Progresivas (PWA).

Tengo un backend en Express + Prisma (multi-tenant / por fraternidades) con autenticación JWT y arquitectura modular (`auth`, `modulo1-admin`, `modulo2-usuarios`). Necesito que generes la estructura base, configuración y componentes core de un **Frontend escalable, limpio, con buenas prácticas de ingeniería y preparado para instalarse en dispositivos móviles (PWA)**, cumpliendo estrictamente con los siguientes requerimientos:

---

## 1. Stack Tecnológico y Arquitectura
* **Core:** React 19 + TypeScript + Vite.
* **UI Framework:** Material UI (MUI) + `@mui/x-date-pickers` (con `dayjs` configurado en español).
* **Enrutamiento y Estado:** React Router DOM v7 + TanStack Query + Context API (para Autenticación y Tema dinámico).
* **Arquitectura:** Basada en *features* (`src/features/auth`, `src/features/admin`, `src/features/usuarios`), apoyada por una capa transversal (`src/shared/`) y configuración global (`src/config/`).
* **Idioma:** Todo el código (variables, interfaces, comentarios, rutas) y la interfaz de usuario deben estar en español claro y profesional.

---

## 2. Configuración Centralizada en `.env` (Limpia y Desacoplada)
Crea un archivo `.env.example` y un módulo centralizado `src/config/env.ts` que lea, valide y exporte las variables de entorno. **El `.env` NO debe contener códigos de colores hexadecimales**, únicamente los identificadores de configuración:

```env
VITE_API_URL=http://localhost:3000/api
VITE_APP_NAME=Gestión de Fraternidades
VITE_APP_SHORT_NAME=Fraternidades
VITE_THEME=rebeldes
VITE_DEFAULT_COLOR_MODE=light
VITE_LOGIN_BG_IMAGE=/assets/backgrounds/login-bg.webp
```

* `VITE_THEME`: Define el identificador del perfil de color base (ej. `default`, `rebeldes`, `fanaticos`). Si el valor configurado no existe en el diccionario de temas, debe aplicar un fallback seguro hacia `default`.
* `VITE_DEFAULT_COLOR_MODE`: Define el modo visual inicial (`light` o `dark`).
* `VITE_LOGIN_BG_IMAGE`: Ruta relativa dentro de `public/` para el fondo de la pantalla de inicio de sesión.

---

## 3. Diccionario de Temas (`src/theme/themeColors.ts`) y Motor Dinámico
Separa la definición visual en un archivo dedicado y fuertemente tipado con TypeScript (`src/theme/themeColors.ts`):

1. **Estructura del Diccionario (`THEME_COLORS`):**
   * Cada clave representa el identificador de una fraternidad o perfil (ej. `default`, `rebeldes`).
   * Cada perfil debe contener:
     * `label`: Nombre legible de la fraternidad/perfil (ej. `"Fraternidad Rebeldes"`).
     * `logos`: Rutas `{ light: string; dark: string }` apuntando a `public/assets/logos/`.
     * `light`: Objeto con `primary`, `secondary`, `error`, `warning`, `info`, `backgroundDefault` y `backgroundPaper` calibrados para **Modo Claro**.
     * `dark`: Objeto con `primary`, `secondary`, `error`, `warning`, `info`, `backgroundDefault` y `backgroundPaper` calibrados con alto contraste para **Modo Oscuro**.

2. **Funcionamiento de `ThemeContext.tsx` y `createAppTheme.ts`:**
   * Antes de iniciar sesión, carga el conjunto de colores definido en `VITE_THEME` (ej. `rebeldes`) combinado con el modo (`light` o `dark`).
   * Al iniciar sesión, si el usuario pertenece a otra fraternidad (según el payload del JWT o respuesta de `POST /auth/login`) y su identificador existe en `THEME_COLORS`, cambia dinámicamente la paleta activa respetando la preferencia `light`/`dark` del usuario.
   * Guarda la preferencia `light`/`dark` en `localStorage` y expone `currentLogo` (que alterna automáticamente entre el logo claro y oscuro del perfil activo).
   * Permite que un usuario con rol `SUPER_ADMIN` pueda previsualizar distintos perfiles de fraternidad desde un selector en la interfaz.

---

## 4. Componentes Propios (Wrapper System / Design System)
Para poder modificar el diseño, bordes, tamaños o variantes de toda la aplicación desde un único lugar sin tocar pantallas individuales, crea componentes envoltorios reutilizables en `src/shared/components/ui/`:

* `AppInput.tsx`: Envuelve `TextField` de MUI con estilos, tamaños y variantes estandarizadas.
* `AppCard.tsx`: Envuelve `Card`, `CardContent` y `CardHeader` adaptándose limpiamente a sombras/elevaciones en modo claro y bordes sutiles en modo oscuro.
* `AppBox.tsx`: Envuelve `Box` con tokens de espaciado estandarizados.
* `AppDatePicker.tsx`: Envuelve `DatePicker` de `@mui/x-date-pickers` configurado con `dayjs` en español.
* `AppButton.tsx`: Envuelve `Button` con soporte nativo para estado `loading` (deshabilitando clics y mostrando spinner).
* Exporta todos desde un archivo barril `src/shared/components/ui/index.ts`.

---

## 5. Layout Principal, Topbar y Menú Lateral Dinámico por Rol
Implementa un `MainLayout.tsx` con diseño **Mobile-First y 100% Responsive**:

* **Menú Lateral Izquierdo (`Sidebar.tsx`):**
  * En escritorio (`md` hacia arriba): `Drawer` permanente o colapsable con el `currentLogo` en la cabecera.
  * En móviles (`xs` - `sm`): `Drawer` temporal deslizable con soporte táctil.
  * **Renderizado dinámico por rol:** Crea `src/config/navigation.ts` donde cada ítem de menú defina `allowedRoles` (ej. `['SUPER_ADMIN', 'ADMIN_FRATERNIDAD', 'FRATERNO']`). El menú debe filtrar y renderizar únicamente las rutas autorizadas para el rol del usuario autenticado.
* **Barra Superior (`Topbar.tsx`):**
  * **A la izquierda (junto al botón hamburguesa en móvil):** Bloque de **Perfil del Usuario** con Avatar (iniciales o foto), Nombre completo, Rol y Fraternidad. Al hacer clic despliega un menú con: *Mi Perfil*, *Alternar Modo Claro / Oscuro* y *Cerrar Sesión*.
  * **Al centro/derecha:** Espacio estructurado para datos clave de la sesión activa (ej. Gestión/Año vigente, estado de aportes o alertas del usuario ingresado) + botón rápido de alternancia Claro/Oscuro (`IconButton` Sol/Luna).

---

## 6. Pantalla de Login
* Imagen de fondo a pantalla completa cargada desde `VITE_LOGIN_BG_IMAGE` (ubicada en `public/`), con un overlay degradado translúcido que garantice contraste tanto en modo claro como en modo oscuro.
* Incluye un botón flotante en la esquina superior derecha para alternar entre Modo Claro y Oscuro incluso antes de iniciar sesión.
* Formulario centrado construido íntegramente con `AppCard`, `AppInput` y `AppButton`, conectado a `POST /auth/login`.

---

## 7. Estructura de `public/`, Formatos de Imagen y Preparación Móvil (PWA)
Configura la carpeta `public/` y `vite-plugin-pwa` para que la aplicación pueda instalarse en celulares Android e iOS ("Agregar a pantalla de inicio"):

```text
public/
├── assets/
│   ├── backgrounds/
│   │   └── login-bg.webp         # Formato .webp (1920x1080px, < 400KB) para carga rápida en datos móviles
│   └── logos/
│       ├── default-light.svg     # Logos en formato vectorial .svg (nunca se pixelan)
│       ├── default-dark.svg
│       ├── rebeldes-light.svg
│       └── rebeldes-dark.svg
├── icons/                        # Íconos obligatorios en formato .png para instalación en celular
│   ├── icon-192x192.png
│   ├── icon-512x512.png
│   └── apple-touch-icon.png      # 180x180px para iOS
├── favicon.ico
└── manifest.webmanifest
```

* Configura `manifest.webmanifest` con `display: "standalone"`, `orientation: "portrait"`, `start_url: "/"` y los íconos PNG correspondientes.
* Sincroniza dinámicamente la etiqueta `<meta name="theme-color">` del `index.html` con el color `primary.main` del tema y modo activo para que la barra de estado del celular combine con la aplicación instalada.
* Configura las etiquetas `<meta name="viewport">` adecuadas para evitar zoom accidental al enfocar inputs en dispositivos móviles.

---

## Entregables Esperados
1. Árbol de directorios completo del proyecto frontend.
2. Contenido de `.env.example` y `src/config/env.ts`.
3. Implementación completa de `src/theme/themeColors.ts` (incluyendo los perfiles `default` y `rebeldes` con sus variantes `light` y `dark`), `ThemeContext.tsx` y `createAppTheme.ts`.
4. Código completo de los 5 componentes wrappers en `src/shared/components/ui/`.
5. Código de `src/config/navigation.ts`, `Sidebar.tsx`, `Topbar.tsx`, `MainLayout.tsx` y `LoginPage.tsx`.
6. Configuración de `public/manifest.webmanifest` e `index.html` optimizado para móviles.