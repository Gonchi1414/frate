import { authRoutes } from '@/modules/auth';
import { adminRoutes } from '@/modules/modulo1-admin';
import { usuariosRoutes } from '@/modules/modulo2-usuarios';
import type { RolUsuario } from '@/shared/types/roles.types';
import type { MapeoRutasModulo } from '@/shared/types/rutas.types';
import {
  extraerMenuDesdeMapeos,
  type ItemMenuGenerado,
} from '@/shared/utils/motorRutas';

/**
 * REGISTRO ÚNICO DE MÓDULOS:
 * Para integrar un módulo nuevo basta con importar su `<descripcion>Routes`
 * desde `@/modules/<modulo>` y agregarlo a este arreglo.
 * Automáticamente se registran:
 *  1) Sus ítems de Nivel 0 en el Sidebar (filtrados por rol)
 *  2) Sus rutas Nivel 0 + acciones Nivel 1 en AppRouter (protegidas con RBAC)
 *  3) Sus migas de pan de 2 niveles en AppBreadcrumbs
 */
export const REGISTRO_RUTAS_MODULOS: ReadonlyArray<MapeoRutasModulo> = [
  adminRoutes,
  usuariosRoutes,
  authRoutes,
];

export type ItemNavegacion = ItemMenuGenerado;

export const MENU_NAVEGACION: ReadonlyArray<ItemNavegacion> =
  extraerMenuDesdeMapeos(REGISTRO_RUTAS_MODULOS);

/**
 * Filtra automáticamente las opciones del Sidebar según el rol del usuario autenticado.
 */
export function obtenerNavegacionPorRol(
  rol: RolUsuario | undefined | null
): ItemNavegacion[] {
  if (!rol) return [];
  return MENU_NAVEGACION.filter((item) => item.allowedRoles.includes(rol));
}
