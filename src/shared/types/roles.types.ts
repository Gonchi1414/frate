/**
 * Tipos transversales de Control de Acceso Basado en Roles (RBAC).
 * Se ubican en `shared/types` para que `config`, `routes` y los módulos
 * compartan el contrato de permisos sin acoplamiento circular entre módulos.
 */

export type RolUsuario = 'SUPER_ADMIN' | 'ADMIN_FRATERNIDAD' | 'FRATERNO';

export const ETIQUETAS_ROL: Record<RolUsuario, string> = {
  SUPER_ADMIN: 'Super Administrador',
  ADMIN_FRATERNIDAD: 'Admin. Fraternidad',
  FRATERNO: 'Fraterno',
};
