import DashboardRoundedIcon from '@mui/icons-material/DashboardRounded';
import AccountBalanceRoundedIcon from '@mui/icons-material/AccountBalanceRounded';
import AdminPanelSettingsRoundedIcon from '@mui/icons-material/AdminPanelSettingsRounded';

import type { MapeoRutasModulo } from '@/shared/types/rutas.types';
import { FormularioFraternidadPage } from '../pages/FormularioFraternidadPage';
import { FraternidadesAdminPage } from '../pages/FraternidadesAdminPage';
import { GestionDirectivaPage } from '../pages/GestionDirectivaPage';
import { ResumenGeneralPage } from '../pages/ResumenGeneralPage';

/**
 * Mapeo declarativo único de `modulo1-admin` (<descripcion>Routes.tsx -> adminRoutes.tsx).
 * Nivel 0 = Listados / Vistas raíz del módulo (se inyectan solos en el Sidebar).
 * Nivel 1 = Acciones hijas (registrar, actualizar/:id) para Router y AppBreadcrumbs.
 */
export const adminRoutes: MapeoRutasModulo = {
  modulo: 'admin',
  rutas: [
    {
      id: 'admin-resumen',
      ruta: '/inicio',
      titulo: 'Resumen General',
      accion: 'listar',
      elemento: <ResumenGeneralPage />,
      allowedRoles: ['SUPER_ADMIN', 'ADMIN_FRATERNIDAD', 'FRATERNO'],
      mostrarEnMenu: true,
      seccionMenu: 'General',
      icono: DashboardRoundedIcon,
    },
    {
      id: 'admin-fraternidades',
      ruta: '/administracion/fraternidades',
      titulo: 'Fraternidades',
      accion: 'listar',
      elemento: <FraternidadesAdminPage />,
      allowedRoles: ['SUPER_ADMIN'],
      mostrarEnMenu: true,
      seccionMenu: 'Administración',
      icono: AccountBalanceRoundedIcon,
      acciones: [
        {
          accion: 'registrar',
          subruta: 'registrar',
          titulo: 'Registrar Fraternidad',
          elemento: <FormularioFraternidadPage modoAccion="registrar" />,
        },
        {
          accion: 'actualizar',
          subruta: 'actualizar/:id',
          titulo: 'Actualizar Fraternidad',
          elemento: <FormularioFraternidadPage modoAccion="actualizar" />,
        },
      ],
    },
    {
      id: 'admin-gestion',
      ruta: '/administracion/gestion',
      titulo: 'Gestión y Directiva',
      accion: 'configurar',
      elemento: <GestionDirectivaPage />,
      allowedRoles: ['SUPER_ADMIN', 'ADMIN_FRATERNIDAD'],
      mostrarEnMenu: true,
      seccionMenu: 'Administración',
      icono: AdminPanelSettingsRoundedIcon,
    },
  ],
};
