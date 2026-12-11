# Contexto del Backend: Sistema de Gestión de Fraternidades & Servidor MCP

Este documento proporciona el contexto técnico y funcional de la API desplegada en producción, diseñado para ser consumido por **Antigravity** (agentes de IA, clientes frontend o flujos de automatización).

* **URL Base de la API:** `https://backend-base-squn.onrender.com/api`
* **Repositorio:** `gonchi1414/backend-base`
* **Stack Tecnológico:** Node.js, Express, Prisma ORM, PostgreSQL/SQLite (según entorno), JWT (Autenticación) y Model Context Protocol (MCP).

---

## 1. ¿Para qué sirve este Backend?

Este backend es una plataforma integral diseñada para la **administración y gestión operativa de fraternidades** (agrupaciones folklóricas, culturales o sociales). Su arquitectura híbrida permite operar de dos formas:
1. **Como una API REST tradicional:** Para ser consumida por aplicaciones web o móviles (Frontends para administradores y miembros).
2. **Como un Servidor MCP (Model Context Protocol):** Permite que agentes de IA (como Antigravity, Claude, etc.) interactúen directamente con la base de datos y ejecuten acciones administrativas mediante lenguaje natural.

---

## 2. Arquitectura y Módulos Principales

El sistema está dividido en 4 módulos funcionales bajo el prefijo `/api`:

### A. Autenticación (`/api/auth`)
Gestiona el acceso seguro mediante tokens **JWT (JSON Web Tokens)**.
* **Funcionalidades:** Inicio de sesión (`login`), validación de credenciales y emisión de tokens con información de rol y pertenencia a fraternidades.
* **Roles:** Diferencia entre `SUPER_ADMIN` (control total del sistema) y usuarios regulares / administradores de fraternidad.

### B. Módulo 1: Administración y Super Admin (`/api/admin`)
Es el núcleo operativo para la gestión estructural del sistema.
* **Gestión de Fraternidades:** Creación, edición, listado y consulta de fraternidades.
* **Gestión de Usuarios y Roles:** Administración de cuentas de usuario, asignación de roles y vinculación de miembros a sus respectivas fraternidades.
* **Control Operativo:** Gestión de estados (activo/inactivo), permisos y configuraciones globales de cada agrupación.

### C. Módulo 2: Portal de Usuarios (`/api/users`)
Enfocado en la experiencia del miembro o fraterno.
* **Funcionalidades:** Consulta de perfil propio, visualización de la información de la fraternidad a la que pertenece y actualización de datos personales básicos.

### D. Módulo MCP - Inteligencia Artificial (`/api/mcp`)
Exposición de capacidades del backend mediante el estándar **Model Context Protocol**.
* **Transporte:** Soporta conexiones SSE (Server-Sent Events) y mensajes JSON-RPC para herramientas de IA.
* **¿Qué puede hacer un agente de IA aquí?**
  * Consultar en tiempo real el listado de fraternidades y sus detalles.
  * Buscar usuarios, verificar estados de membresía y roles.
  * Ejecutar tareas administrativas (crear registros, actualizar estados) sin necesidad de construir consultas SQL o peticiones REST manuales, utilizando las *Tools* definidas en `mcp.server.js`.

---

## 3. Guía Rápida de Endpoints (REST)

Para interactuar con los endpoints protegidos, se debe incluir la cabecera:
`Authorization: Bearer <TU_TOKEN_JWT>`

| Método | Endpoint | Descripción | Acceso |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Inicia sesión y devuelve el token JWT. | Público |
| `GET` | `/api/admin/fraternidades` | Lista todas las fraternidades registradas. | Admin / SuperAdmin |
| `POST` | `/api/admin/fraternidades` | Crea una nueva fraternidad. | SuperAdmin |
| `GET` | `/api/admin/usuarios` | Lista los usuarios del sistema. | Admin / SuperAdmin |
| `POST` | `/api/admin/usuarios` | Registra un nuevo usuario o miembro. | Admin / SuperAdmin |
| `GET` | `/api/users/perfil` | Obtiene los datos del usuario autenticado. | Usuario Autenticado |
| `GET` | `/api/mcp/sse` | Punto de conexión SSE para clientes MCP. | Agentes IA / MCP |
| `POST` | `/api/mcp/messages` | Envío de comandos JSON-RPC al servidor MCP. | Agentes IA / MCP |

*(Nota: Las rutas exactas de cada controlador pueden verificarse en las colecciones de Postman incluidas en la carpeta `/postman` del proyecto).*

---

## 4. Capacidades para Antigravity (Prompts / Casos de Uso)

Si vas a conectar **Antigravity** a este backend, puedes instruirlo para realizar tareas como:

1. **Generación de Frontend:** *"Crea un dashboard en React que consuma `https://backend-base-squn.onrender.com/api`, permita hacer login y muestre una tabla con las fraternidades obtenidas de `/api/admin`."*
2. **Automatización vía MCP:** Conectar el endpoint `/api/mcp/sse` como herramienta externa para pedirle al agente: *"Revisa cuántas fraternidades activas tenemos registradas y dame un resumen de los usuarios administradores."*
3. **Pruebas e Integración:** Utilizar la URL base para validar flujos de autenticación JWT y manejo de permisos basados en roles (RBAC).

---

## 5. Consideraciones del Entorno en Render
* **Cold Start (Inicio en frío):** Al estar alojado en Render (plan gratuito/instancia estándar), si el servicio no recibe peticiones durante 15 minutos, la primera solicitud puede tardar entre **30 y 50 segundos** en responder mientras el contenedor despierta. Las peticiones posteriores serán inmediatas.
* **CORS:** Configurado para aceptar peticiones desde clientes externos.