import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  establecerFraternidadActivaHttp,
  registrarManejadorSesionExpirada,
} from '@/shared/api/clienteHttp';
import { useAppTheme } from '@/theme/ThemeContext';
import type {
  CredencialesInicioSesion,
  UsuarioAutenticado,
} from '../types/auth.types';
import { authService } from '../services/auth.service';

const CLAVES_STORAGE_HEREDADAS = [
  'fraternidades_jwt_token',
  'fraternidades_usuario_sesion',
] as const;

export interface ContextoAutenticacionValor {
  usuario: UsuarioAutenticado | null;
  estaAutenticado: boolean;
  cargandoSesion: boolean;
  iniciarSesion: (credenciales: CredencialesInicioSesion) => Promise<void>;
  cerrarSesion: () => Promise<void>;
  cerrarTodasLasSesiones: () => Promise<void>;
  recargarPerfil: () => Promise<void>;
}

const AuthContext = createContext<ContextoAutenticacionValor | undefined>(
  undefined
);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const { sincronizarTemaFraternidadUsuario } = useAppTheme();

  const [usuario, setUsuario] = useState<UsuarioAutenticado | null>(null);
  const [cargandoSesion, setCargandoSesion] = useState<boolean>(true);

  const aplicarUsuarioEnSesion = useCallback(
    (nuevoUsuario: UsuarioAutenticado | null) => {
      setUsuario(nuevoUsuario);
      establecerFraternidadActivaHttp(nuevoUsuario?.fraternidadId ?? null);
      sincronizarTemaFraternidadUsuario(
        nuevoUsuario ? nuevoUsuario.fraternidadSlug : null
      );
    },
    [sincronizarTemaFraternidadUsuario]
  );

  // Hidrata la sesión exclusivamente desde el backend (GET /api/auth/me + cookies HttpOnly)
  useEffect(() => {
    let activo = true;

    // Elimina claves obsoletas de localStorage que pudieron quedar de versiones anteriores
    if (typeof window !== 'undefined') {
      for (const clave of CLAVES_STORAGE_HEREDADAS) {
        window.localStorage.removeItem(clave);
      }
    }

    const hidratarSesion = async () => {
      try {
        const perfil = await authService.obtenerPerfilActual();
        if (!activo) return;
        aplicarUsuarioEnSesion(perfil);
      } catch {
        if (!activo) return;
        aplicarUsuarioEnSesion(null);
      } finally {
        if (activo) {
          setCargandoSesion(false);
        }
      }
    };

    void hidratarSesion();

    return () => {
      activo = false;
    };
  }, [aplicarUsuarioEnSesion]);

  // Si el refresh token falla definitivamente en cualquier petición protegida, limpia la sesión
  useEffect(() => {
    registrarManejadorSesionExpirada(() => {
      aplicarUsuarioEnSesion(null);
      queryClient.clear();
    });

    return () => {
      registrarManejadorSesionExpirada(null);
    };
  }, [aplicarUsuarioEnSesion, queryClient]);

  const iniciarSesion = useCallback(
    async (credenciales: CredencialesInicioSesion) => {
      const respuesta = await authService.iniciarSesion(credenciales);
      aplicarUsuarioEnSesion(respuesta.usuario);
    },
    [aplicarUsuarioEnSesion]
  );

  const recargarPerfil = useCallback(async () => {
    const perfil = await authService.obtenerPerfilActual();
    aplicarUsuarioEnSesion(perfil);
  }, [aplicarUsuarioEnSesion]);

  const cerrarSesion = useCallback(async () => {
    try {
      await authService.cerrarSesion();
    } catch {
      // Incluso si falla la red, limpiamos el estado local en memoria
    } finally {
      aplicarUsuarioEnSesion(null);
      queryClient.clear();
    }
  }, [aplicarUsuarioEnSesion, queryClient]);

  const cerrarTodasLasSesiones = useCallback(async () => {
    try {
      await authService.cerrarTodasLasSesiones();
    } catch {
      // Incluso si falla la red, limpiamos el estado local en memoria
    } finally {
      aplicarUsuarioEnSesion(null);
      queryClient.clear();
    }
  }, [aplicarUsuarioEnSesion, queryClient]);

  const valor = useMemo<ContextoAutenticacionValor>(
    () => ({
      usuario,
      estaAutenticado: Boolean(usuario),
      cargandoSesion,
      iniciarSesion,
      cerrarSesion,
      cerrarTodasLasSesiones,
      recargarPerfil,
    }),
    [
      usuario,
      cargandoSesion,
      iniciarSesion,
      cerrarSesion,
      cerrarTodasLasSesiones,
      recargarPerfil,
    ]
  );

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth(): ContextoAutenticacionValor {
  const contexto = useContext(AuthContext);
  if (!contexto) {
    throw new Error('useAuth debe utilizarse dentro de un <AuthProvider>.');
  }
  return contexto;
}
