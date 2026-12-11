/**
 * API Pública (Fachada) del módulo `modulo2-usuarios`.
 * REGLA GENERAL: Ningún archivo externo debe importar subcarpetas internas de `src/modules/modulo2-usuarios/*`.
 */

export { usuariosRoutes } from './routes/usuariosRoutes';
export type {
  CuotaAporteItem,
  EstadoAfiliacionFraterno,
  FraternoItem,
} from './types/modulo2Usuarios.types';
