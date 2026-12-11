import type { ReactNode } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { Box, CircularProgress } from '@mui/material';

import { useAuth } from '@/modules/auth';
import type { RolUsuario } from '@/shared/types/roles.types';

export interface RutaProtegidaProps {
  allowedRoles?: ReadonlyArray<RolUsuario>;
  children?: ReactNode;
}

/**
 * Guardián de rutas autenticadas y control de acceso basado en roles (RBAC).
 */
export function RutaProtegida({
  allowedRoles,
  children,
}: RutaProtegidaProps) {
  const { estaAutenticado, usuario, cargandoSesion } = useAuth();

  if (cargandoSesion) {
    return (
      <Box
        sx={{
          minHeight: '100dvh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <CircularProgress color="primary" />
      </Box>
    );
  }

  if (!estaAutenticado || !usuario) {
    return <Navigate to="/iniciar-sesion" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(usuario.rol)) {
    return <Navigate to="/inicio" replace />;
  }

  return children ? <>{children}</> : <Outlet />;
}
