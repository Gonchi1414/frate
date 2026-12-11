import { peticionHttp } from '@/shared/api/clienteHttp';
import type { RolUsuario } from '@/shared/types/roles.types';
import { THEME_COLORS, existePerfilTema } from '@/theme/themeColors';
import type {
  CredencialesInicioSesion,
  MembresiaUsuario,
  RespuestaInicioSesion,
  UsuarioAutenticado,
} from '../types/auth.types';

/**
 * Prefijo de endpoints del módulo `auth` en el backend Express.
 */
const RUTA_BASE_AUTH = '/auth';

interface RolAnidadoApi {
  id?: number | string;
  nombre?: string;
  permisos?: Record<string, unknown>;
}

interface FraternidadAnidadaApi {
  id?: number | string;
  nombre?: string;
  slug?: string;
  estado?: string;
}

interface MembresiaCrudaApi {
  // Formato aplanado (/auth/login y /auth/refresh)
  membresiaId?: number | string;
  fraternidadId?: number | string;
  fraternidadNombre?: string;
  fraternidadSlug?: string;
  estadoMembresia?: string;
  permisos?: Record<string, unknown>;
  // Formato anidado (/auth/me)
  id?: number | string;
  estado?: string;
  fraternidad?: FraternidadAnidadaApi | null;
  rol?: string | RolAnidadoApi | null;
}

interface UsuarioCrudoApi {
  id?: number | string;
  ci?: string | null;
  email?: string;
  correo?: string;
  name?: string;
  nombre?: string;
  nombreCompleto?: string;
  telefono?: string | null;
  esSuperAdmin?: boolean;
  activo?: boolean;
  rol?: string;
  role?: string;
  avatarUrl?: string | null;
  gestionVigente?: string | number;
  estadoAportes?: string;
  alertasActivas?: number;
  membresias?: MembresiaCrudaApi[];
}

interface RespuestaEnvoltorioUsuarioApi {
  user?: UsuarioCrudoApi;
  usuario?: UsuarioCrudoApi;
  data?: {
    user?: UsuarioCrudoApi;
    usuario?: UsuarioCrudoApi;
  };
}

let promesaPerfilEnCurso: Promise<UsuarioAutenticado> | null = null;

function normalizarTextoComparacion(valor: string): string {
  return valor
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toUpperCase();
}

function extraerPermisos(valor: unknown): Record<string, boolean> {
  if (!valor || typeof valor !== 'object' || Array.isArray(valor)) {
    return {};
  }

  const resultado: Record<string, boolean> = {};
  for (const [clave, activo] of Object.entries(
    valor as Record<string, unknown>
  )) {
    if (typeof activo === 'boolean') {
      resultado[clave] = activo;
    }
  }
  return resultado;
}

function normalizarMembresia(item: MembresiaCrudaApi): MembresiaUsuario {
  const rolAnidado =
    item.rol && typeof item.rol === 'object' ? item.rol : null;
  const fraternidadAnidada =
    item.fraternidad && typeof item.fraternidad === 'object'
      ? item.fraternidad
      : null;

  const id = String(item.membresiaId ?? item.id ?? '').trim();
  const fraternidadId = String(
    item.fraternidadId ?? fraternidadAnidada?.id ?? ''
  ).trim();
  const fraternidadSlug =
    String(item.fraternidadSlug ?? fraternidadAnidada?.slug ?? '')
      .trim()
      .toLowerCase() || 'default';
  const fraternidadNombre =
    String(item.fraternidadNombre ?? fraternidadAnidada?.nombre ?? '').trim() ||
    (existePerfilTema(fraternidadSlug)
      ? THEME_COLORS[fraternidadSlug].label
      : 'Institucional');

  const rolNombre =
    typeof item.rol === 'string'
      ? item.rol.trim() || 'Fraterno'
      : String(rolAnidado?.nombre ?? 'Fraterno').trim() || 'Fraterno';

  const permisos = extraerPermisos(item.permisos ?? rolAnidado?.permisos);
  const estadoMembresia =
    String(item.estadoMembresia ?? item.estado ?? 'Activo').trim() || 'Activo';

  return {
    id,
    fraternidadId,
    fraternidadNombre,
    fraternidadSlug,
    rolNombre,
    permisos,
    estadoMembresia,
  };
}

function resolverRolUsuario(
  esSuperAdmin: boolean,
  membresiaActiva: MembresiaUsuario | null,
  rolExplicito?: string
): RolUsuario {
  if (esSuperAdmin) {
    return 'SUPER_ADMIN';
  }

  if (membresiaActiva?.permisos.all === true) {
    return 'ADMIN_FRATERNIDAD';
  }

  const candidatoRol = membresiaActiva?.rolNombre ?? rolExplicito ?? '';
  const normalizado = normalizarTextoComparacion(candidatoRol);

  if (normalizado === 'SUPER_ADMIN' || normalizado === 'SUPERADMIN') {
    return 'SUPER_ADMIN';
  }

  if (
    normalizado === 'PRESIDENTE' ||
    normalizado === 'ADMIN_FRATERNIDAD' ||
    normalizado === 'ADMIN' ||
    normalizado === 'ADMINISTRADOR'
  ) {
    return 'ADMIN_FRATERNIDAD';
  }

  return 'FRATERNO';
}

function seleccionarMembresiaActiva(
  membresias: MembresiaUsuario[]
): MembresiaUsuario | null {
  if (membresias.length === 0) return null;

  const activa = membresias.find(
    (m) => !normalizarTextoComparacion(m.estadoMembresia).includes('INACTIV')
  );
  return activa ?? membresias[0];
}

function extraerObjetoUsuario(
  respuesta: RespuestaEnvoltorioUsuarioApi | UsuarioCrudoApi
): UsuarioCrudoApi {
  if (!respuesta || typeof respuesta !== 'object') {
    throw new Error('La respuesta del servidor no contiene un usuario válido.');
  }

  const envoltorio = respuesta as RespuestaEnvoltorioUsuarioApi;
  const candidato =
    envoltorio.data?.user ??
    envoltorio.data?.usuario ??
    envoltorio.user ??
    envoltorio.usuario ??
    (respuesta as UsuarioCrudoApi);

  if (!candidato || (candidato.id === undefined && !candidato.email && !candidato.correo)) {
    throw new Error('La respuesta del servidor no incluyó datos de usuario válidos.');
  }

  return candidato;
}

function normalizarUsuarioApi(
  respuesta: RespuestaEnvoltorioUsuarioApi | UsuarioCrudoApi,
  correoRespaldo?: string
): UsuarioAutenticado {
  const origen = extraerObjetoUsuario(respuesta);
  const esSuperAdmin = Boolean(origen.esSuperAdmin);
  const activo = origen.activo ?? true;

  const membresias = Array.isArray(origen.membresias)
    ? origen.membresias
        .filter((m): m is MembresiaCrudaApi => Boolean(m && typeof m === 'object'))
        .map(normalizarMembresia)
    : [];

  const membresiaActiva = seleccionarMembresiaActiva(membresias);
  const rol = resolverRolUsuario(
    esSuperAdmin,
    membresiaActiva,
    origen.rol ?? origen.role
  );

  const correo = String(
    origen.email ?? origen.correo ?? correoRespaldo ?? ''
  ).trim();

  const nombreCompleto = String(
    origen.nombreCompleto ??
      origen.name ??
      origen.nombre ??
      (correo ? correo.split('@')[0] : 'Usuario')
  ).trim();

  const fraternidadId = membresiaActiva?.fraternidadId || null;
  const fraternidadSlug = membresiaActiva?.fraternidadSlug || 'default';
  const fraternidadNombre = membresiaActiva
    ? membresiaActiva.fraternidadNombre
    : 'Institucional';

  const anioActual = String(new Date().getFullYear());

  return {
    id: String(origen.id ?? ''),
    ci: typeof origen.ci === 'string' && origen.ci.trim() ? origen.ci.trim() : undefined,
    nombreCompleto,
    correo,
    telefono:
      typeof origen.telefono === 'string' && origen.telefono.trim()
        ? origen.telefono.trim()
        : undefined,
    esSuperAdmin,
    activo,
    rol,
    rolFraternidad: membresiaActiva?.rolNombre ?? null,
    permisos: membresiaActiva?.permisos ?? (esSuperAdmin ? { all: true } : {}),
    fraternidadId,
    fraternidadSlug,
    fraternidadNombre,
    membresias,
    avatarUrl:
      typeof origen.avatarUrl === 'string' && origen.avatarUrl.trim()
        ? origen.avatarUrl.trim()
        : undefined,
    resumenSesion: {
      gestionVigente: String(origen.gestionVigente ?? anioActual),
      estadoAportes:
        origen.estadoAportes === 'PENDIENTE' ||
        origen.estadoAportes === 'EN_MORA'
          ? origen.estadoAportes
          : 'AL_DIA',
      alertasActivas:
        typeof origen.alertasActivas === 'number' ? origen.alertasActivas : 0,
    },
  };
}

/**
 * Servicio HTTP del módulo `auth`.
 * Trabaja 100% con cookies `HttpOnly` gestionadas por el navegador (`credentials: 'include'`).
 */
export const authService = {
  async iniciarSesion(
    credenciales: CredencialesInicioSesion
  ): Promise<RespuestaInicioSesion> {
    const respuestaCruda = await peticionHttp<RespuestaEnvoltorioUsuarioApi>(
      `${RUTA_BASE_AUTH}/login`,
      {
        method: 'POST',
        omitirRefresh: true,
        omitirFraternidad: true,
        cuerpo: {
          email: credenciales.correo.trim(),
          password: credenciales.contrasena,
        },
      }
    );

    const usuario = normalizarUsuarioApi(
      respuestaCruda,
      credenciales.correo.trim()
    );
    return { usuario };
  },

  /**
   * Obtiene el usuario autenticado actual desde `GET /api/auth/me`.
   * Deduplica llamadas concurrentes (ej. doble montaje de React StrictMode) para
   * evitar peticiones y refrescos duplicados.
   */
  async obtenerPerfilActual(): Promise<UsuarioAutenticado> {
    if (promesaPerfilEnCurso) {
      return promesaPerfilEnCurso;
    }

    promesaPerfilEnCurso = peticionHttp<
      UsuarioCrudoApi | RespuestaEnvoltorioUsuarioApi
    >(`${RUTA_BASE_AUTH}/me`, {
      method: 'GET',
      omitirFraternidad: true,
      notificarSesionExpirada: false,
    })
      .then((respuesta) => normalizarUsuarioApi(respuesta))
      .finally(() => {
        promesaPerfilEnCurso = null;
      });

    return promesaPerfilEnCurso;
  },

  async cerrarSesion(): Promise<void> {
    await peticionHttp<{ message?: string }>(`${RUTA_BASE_AUTH}/logout`, {
      method: 'POST',
      omitirRefresh: true,
      omitirFraternidad: true,
    });
  },

  async cerrarTodasLasSesiones(): Promise<void> {
    await peticionHttp<{ message?: string }>(`${RUTA_BASE_AUTH}/logout-all`, {
      method: 'POST',
      omitirRefresh: true,
      omitirFraternidad: true,
    });
  },
};
