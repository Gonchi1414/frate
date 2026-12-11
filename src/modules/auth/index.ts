/**
 * API Pública (Fachada) del módulo `auth`.
 * REGLA GENERAL: Ningún archivo externo debe importar subcarpetas internas de `src/modules/auth/*`.
 */

export {
  AuthProvider,
  useAuth,
  type ContextoAutenticacionValor,
} from './context/AuthContext';
export { authRoutes } from './routes/authRoutes';
export type {
  CredencialesInicioSesion,
  EstadoAporteSesion,
  MembresiaUsuario,
  ResumenSesionActiva,
  RespuestaInicioSesion,
  UsuarioAutenticado,
} from './types/auth.types';
