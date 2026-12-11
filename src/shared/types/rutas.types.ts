import type { ComponentType, ReactNode } from 'react';
import type { SvgIconProps } from '@mui/material';
import type { RolUsuario } from './roles.types';

export type SeccionMenuNavegacion = 'General' | 'Administración' | 'Fraternos';

/**
 * Tipos de acción estandarizados para distinguir operaciones en rutas y breadcrumbs.
 */
export type TipoAccionRuta =
  | 'listar'
  | 'registrar'
  | 'actualizar'
  | 'detalle'
  | 'configurar';

export const ETIQUETAS_ACCION_RUTA: Record<TipoAccionRuta, string> = {
  listar: 'Listado',
  registrar: 'Registro',
  actualizar: 'Actualización',
  detalle: 'Detalle',
  configurar: 'Configuración',
};

/**
 * Nivel 1 (máximo nivel de profundidad): Acción específica dentro de un módulo
 * como registrar, actualizar (:id) o ver detalle.
 */
export interface DefinicionAccionNivel1 {
  /** Tipo semántico de la acción para distinguirla en UI y Breadcrumbs */
  accion: Exclude<TipoAccionRuta, 'listar'>;
  /** Segmento relativo al Nivel 0 (ej. 'registrar', 'actualizar/:id') */
  subruta: string;
  /** Título legible para el Nivel 1 del Breadcrumb (ej. 'Registrar Fraterno') */
  titulo: string;
  /** Vista a renderizar en esta acción */
  elemento: ReactNode;
  /** Roles permitidos; si se omite, hereda automáticamente allowedRoles del Nivel 0 */
  allowedRoles?: ReadonlyArray<RolUsuario>;
}

/**
 * Nivel 0: Ruta raíz / listado principal de un recurso del módulo.
 */
export interface DefinicionRutaNivel0 {
  id: string;
  /** Ruta absoluta de Nivel 0 (ej. '/usuarios/fraternos') */
  ruta: string;
  /** Título principal (usado tanto en el Sidebar como en el Nivel 0 del Breadcrumb) */
  titulo: string;
  /** Tipo de acción raíz (por defecto 'listar') */
  accion?: 'listar' | 'configurar';
  /** Vista principal de Nivel 0 */
  elemento: ReactNode;
  /** Roles autorizados para ver el ítem en Sidebar y acceder a la ruta */
  allowedRoles: ReadonlyArray<RolUsuario>;
  /** Si es true, se inyecta automáticamente en el menú lateral (navigation.ts) */
  mostrarEnMenu?: boolean;
  /** Sección de agrupación en el Sidebar */
  seccionMenu?: SeccionMenuNavegacion;
  /** Ícono vectorial para el Sidebar */
  icono?: ComponentType<SvgIconProps>;
  /** Sub-rutas de acciones (Nivel 1). La arquitectura limita estrictamente a Nivel 0 + Nivel 1 */
  acciones?: ReadonlyArray<DefinicionAccionNivel1>;
}

export interface DefinicionRutaPublica {
  id: string;
  ruta: string;
  titulo: string;
  elemento: ReactNode;
}

/**
 * Estructura única exportada por cada archivo `<modulo>Routes.tsx`.
 */
export interface MapeoRutasModulo {
  /** Descripción de una palabra del módulo (ej. 'auth', 'admin', 'usuarios') */
  modulo: string;
  /** Rutas públicas fuera del MainLayout (ej. '/iniciar-sesion') */
  rutasPublicas?: ReadonlyArray<DefinicionRutaPublica>;
  /** Rutas privadas estructuradas en máximo 2 niveles (Nivel 0 -> Nivel 1) */
  rutas: ReadonlyArray<DefinicionRutaNivel0>;
}

/**
 * Resultado resuelto de Breadcrumb para la URL activa (máximo 2 niveles).
 */
export interface MigajaResuelta {
  modulo: string;
  nivel0: {
    titulo: string;
    ruta: string;
    accion: 'listar' | 'configurar';
  };
  nivel1: {
    titulo: string;
    rutaActual: string;
    accion: Exclude<TipoAccionRuta, 'listar'>;
    parametros: Record<string, string | undefined>;
  } | null;
}
