import {
  ETIQUETAS_ROL,
  type RolUsuario,
} from '@/shared/types/roles.types';

export { ETIQUETAS_ROL, type RolUsuario };

export type EstadoAporteSesion = 'AL_DIA' | 'PENDIENTE' | 'EN_MORA';

export interface ResumenSesionActiva {
  /** Gestión o año institucional vigente */
  gestionVigente: string;
  /** Estado resumido de aportes del usuario ingresado */
  estadoAportes: EstadoAporteSesion;
  /** Cantidad de alertas o notificaciones activas */
  alertasActivas: number;
}

export interface MembresiaUsuario {
  id: string;
  fraternidadId: string;
  fraternidadNombre: string;
  fraternidadSlug: string;
  /** Nombre exacto del rol en la fraternidad (ej. 'Presidente', 'Tesorero', 'Guia', 'Fraterno') */
  rolNombre: string;
  permisos: Record<string, boolean>;
  estadoMembresia: string;
}

export interface UsuarioAutenticado {
  id: string;
  ci?: string;
  nombreCompleto: string;
  correo: string;
  telefono?: string;
  esSuperAdmin: boolean;
  activo: boolean;
  /** Rol RBAC normalizado para navegación y rutas del frontend */
  rol: RolUsuario;
  /** Nombre exacto del rol dentro de la fraternidad activa (si aplica) */
  rolFraternidad: string | null;
  /** Permisos de la membresía activa */
  permisos: Record<string, boolean>;
  /** Identificador de fraternidad en base de datos (enviado en x-fraternidad-id) */
  fraternidadId: string | null;
  /** Identificador/slug visual que mapea con THEME_COLORS (ej. 'rebeldes', 'fanaticos') */
  fraternidadSlug: string;
  /** Nombre legible de la fraternidad */
  fraternidadNombre: string;
  /** Listado normalizado de membresías del usuario */
  membresias: MembresiaUsuario[];
  avatarUrl?: string;
  resumenSesion: ResumenSesionActiva;
}

export interface CredencialesInicioSesion {
  correo: string;
  contrasena: string;
}

export interface RespuestaInicioSesion {
  usuario: UsuarioAutenticado;
}
