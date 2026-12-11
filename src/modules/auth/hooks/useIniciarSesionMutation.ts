import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import type { CredencialesInicioSesion } from '../types/auth.types';

/**
 * Hook de caso de uso para inicio de sesión.
 * Separa la gestión asíncrona (TanStack Query) de la interfaz visual (`LoginPage`).
 */
export function useIniciarSesionMutation() {
  const navegar = useNavigate();
  const { iniciarSesion } = useAuth();

  return useMutation({
    mutationKey: ['auth', 'iniciar-sesion'],
    mutationFn: (credenciales: CredencialesInicioSesion) =>
      iniciarSesion(credenciales),
    onSuccess: () => {
      navegar('/inicio', { replace: true });
    },
  });
}
