# Documentación y Presentaciones Técnicas (`docs/`)

Esta carpeta contiene dos presentaciones ejecutivas y técnicas sobre la arquitectura del frontend multi-fraternidad, disponibles tanto en **Diapositivas Web Interactivas (`.html`)** listas para exponer en navegador sin conexión, como en **Markdown con diagramas Mermaid / Marp (`.md`)** para lectura rápida en el editor o repositorio.

---

## Catálogo de Presentaciones

### 1. Arquitectura Escalable y Desarrollo Ordenado
Explica los pilares que mantienen el proyecto limpio: modularización espejo 1:1 con el backend (`src/modules/`), flujo unidireccional de capas, regla de fachada pública (`index.ts`), motor automático de rutas de 2 niveles (`<palabra>Routes.tsx` + `AppBreadcrumbs`) y preparación PWA móvil.
* **Diapositivas Interactivas (Navegador / Proyector):** `01-arquitectura-desarrollo-ordenado.html`
* **Documento Markdown / Marp:** `01-arquitectura-desarrollo-ordenado.md`

### 2. Componentización UI y Motor Dinámico de Colores
Explica cómo funciona el sistema de componentes propios categorizados por uso en `src/shared/components/ui/` (`formularios`, `acciones`, `superficies`, `estructura`, `navegacion`) y cómo se definen y aplican dinámicamente las paletas Claro/Oscuro y logotipos en `src/theme/themeColors.ts` (incluye un **simulador interactivo en vivo** en la diapositiva 6 de la versión HTML).
* **Diapositivas Interactivas (Navegador / Proyector):** `02-componentizacion-y-sistema-colores.html`
* **Documento Markdown / Marp:** `02-componentizacion-y-sistema-colores.md`

### 3. API RESTful con JSON, Fetch vs. Axios y Manejo de Errores / CORS
Cubre los principios de APIs RESTful, anatomía de Request/Response JSON, códigos de estado HTTP (`2xx`–`5xx`), comparativa técnica y de código entre **Fetch API** y **Axios**, manejo de errores con rotación `401 → refresh` (single-flight lock), CORS/Preflight `OPTIONS`, cookies `HttpOnly` y proxy local (incluye un **laboratorio interactivo** en la diapositiva 10).
* **Diapositivas Interactivas (Navegador / Proyector):** `03-api-restful-json-fetch-axios-cors.html`

---

## Cómo Exponer o Exportar a PDF

1. **Para exponer en pantalla completa:** Haz doble clic sobre cualquiera de los archivos `.html` para abrirlo en Chrome o Edge, presiona el botón **Pantalla Completa** y avanza con las flechas del teclado (`←` / `→`).
2. **Para exportar las diapositivas a PDF:** Con el archivo `.html` abierto en el navegador, presiona `Ctrl + P`, elige **Guardar como PDF** y activa **Gráficos de fondo**.
