/**
 * API Pública (Fachada) del módulo `modulo1-admin`.
 * REGLA GENERAL: Ningún archivo externo debe importar subcarpetas internas de `src/modules/modulo1-admin/*`.
 */

export { adminRoutes } from './routes/adminRoutes';
export type {
  IndicadoresGestionFraternidad,
  ParametrosGestionDirectiva,
} from './types/modulo1Admin.types';
