import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import type { MapeoRutasModulo } from '@/shared/types/rutas.types';
import { LoginPage } from '../pages/LoginPage';
import { MiPerfilPage } from '../pages/MiPerfilPage';

/**
 * Mapeo declarativo único del módulo `auth` (<descripcion>Routes.tsx).
 * Alimenta automáticamente AppRouter, Sidebar (navigation.ts) y AppBreadcrumbs.
 */
export const authRoutes: MapeoRutasModulo = {
  modulo: 'auth',
  rutasPublicas: [
    {
      id: 'auth-login',
      ruta: '/iniciar-sesion',
      titulo: 'Iniciar Sesión',
      elemento: <LoginPage />,
    },
  ],
  rutas: [
    {
      id: 'auth-mi-perfil',
      ruta: '/mi-perfil',
      titulo: 'Mi Perfil',
      accion: 'configurar',
      elemento: <MiPerfilPage />,
      allowedRoles: ['SUPER_ADMIN', 'ADMIN_FRATERNIDAD', 'FRATERNO'],
      mostrarEnMenu: true,
      seccionMenu: 'General',
      icono: PersonRoundedIcon,
    },
  ],
};
