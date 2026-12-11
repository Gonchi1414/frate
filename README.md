# Frontend Multi-Fraternidad (React 19 + TypeScript + MUI v7 + PWA)

Aplicación Web Progresiva (**PWA**) **Mobile-First** para la gestión administrativa, padrón de integrantes y seguimiento de aportes por fraternidades. Diseñada con arquitectura modular espejo **1 a 1** respecto al backend en Express + Prisma (`auth`, `modulo1-admin`, `modulo2-usuarios`).

---

## 1. Requerimientos Previos

Antes de instalar y levantar el servicio, asegúrate de contar con:

* **Node.js:** `>= 20.11.0` (recomendado **Node.js 22 LTS**; verificado con `v22.13.1`).
* **Gestor de paquetes:** **npm** `>= 10.0.0` (incluido con Node.js).
* **Servicio Backend:** API REST en Express + Prisma corriendo por defecto en `http://localhost:3000/api` (`POST /auth/login`).
* **Navegador compatible con PWA:** Google Chrome, Microsoft Edge o Safari (iOS) para probar la opción *"Instalar aplicación"* / *"Agregar a pantalla de inicio"*.

Para verificar tus versiones instaladas:

```powershell
node -v
npm -v
```

---

## 2. Configuración e Instalación Paso a Paso

### Paso 1: Ubicarse en la carpeta del proyecto e instalar dependencias

```powershell
cd frontend_fra
npm install
```

### Paso 2: Configurar las variables de entorno (`.env`)

Crea tu archivo `.env` en la raíz copiando la plantilla `.env.example`:

* **En Windows (PowerShell):**
  ```powershell
  Copy-Item .env.example .env
  ```
* **En Linux / macOS / Git Bash:**
  ```bash
  cp .env.example .env
  ```

Ajusta los valores de `.env` según tu entorno (recuerda **no colocar códigos de colores hexadecimales** en `.env`; los colores viven en `src/theme/themeColors.ts`):

| Variable | Ejemplo por Defecto | Descripción |
| :--- | :--- | :--- |
| `VITE_API_URL` | `http://localhost:3000/api` | URL base del backend Express + Prisma |
| `VITE_APP_NAME` | `Gestión de Fraternidades` | Título completo de la aplicación |
| `VITE_APP_SHORT_NAME` | `Fraternidades` | Nombre corto al instalar en celular |
| `VITE_THEME` | `rebeldes` | Identificador del perfil visual inicial (`default`, `rebeldes`, `fanaticos`) |
| `VITE_DEFAULT_COLOR_MODE` | `light` | Modo visual inicial (`light` o `dark`) |
| `VITE_LOGIN_BG_IMAGE` | `/assets/backgrounds/login-bg.webp` | Ruta dentro de `public/` para la imagen de fondo del Login |

---

## 3. Levantar el Servicio

### Modo Desarrollo (con recarga en caliente HMR)

```powershell
npm run dev
```

* La aplicación quedará disponible en: **http://localhost:5173**

### Compilación y Verificación para Producción (incluye Service Worker PWA)

Para validar el tipado estricto de TypeScript, generar los paquetes optimizados en `dist/` y probar la instalación **PWA** real:

```powershell
# 1. Verificar que no existan errores de tipos en TypeScript
npm run lint

# 2. Compilar a producción y generar el Service Worker (dist/)
npm run build

# 3. Levantar servidor local de previsualización de producción
npm run preview
```

* La previsualización de producción y prueba de instalación PWA quedará disponible en: **http://localhost:4173**

---

## 4. Scripts Disponibles en `package.json`

| Comando | Acción |
| :--- | :--- |
| `npm run dev` | Inicia el servidor de desarrollo de Vite |
| `npm run build` | Ejecuta `tsc -b` y construye la versión optimizada + PWA en `dist/` |
| `npm run lint` | Ejecuta verificación estricta de tipos (`tsc --noEmit`) |
| `npm run preview` | Sirve localmente la carpeta `dist/` compilada para validar producción y PWA |

---

## 5. Documentación de Arquitectura y Presentaciones

* **Regla obligatoria para crear o mantener módulos:** [`src/modules/REGLA_MODULOS.md`](./src/modules/REGLA_MODULOS.md)
* **Presentación 01 — Arquitectura y Desarrollo Ordenado:** [`docs/01-arquitectura-desarrollo-ordenado.html`](./docs/01-arquitectura-desarrollo-ordenado.html) ([versión Markdown](./docs/01-arquitectura-desarrollo-ordenado.md))
* **Presentación 02 — Componentización UI y Sistema de Colores:** [`docs/02-componentizacion-y-sistema-colores.html`](./docs/02-componentizacion-y-sistema-colores.html) ([versión Markdown](./docs/02-componentizacion-y-sistema-colores.md))
