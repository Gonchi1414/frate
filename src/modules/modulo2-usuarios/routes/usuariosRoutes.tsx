import GroupsRoundedIcon from '@mui/icons-material/GroupsRounded';
import PaymentsRoundedIcon from '@mui/icons-material/PaymentsRounded';

import type { MapeoRutasModulo } from '@/shared/types/rutas.types';
import { EstadoAportesPage } from '../pages/EstadoAportesPage';
import { FormularioFraternoPage } from '../pages/FormularioFraternoPage';
import { PadronFraternosPage } from '../pages/PadronFraternosPage';

/**
 * Mapeo declarativo único de `modulo2-usuarios` (<descripcion>Routes.tsx -> usuariosRoutes.tsx).
 * Nivel 0 = Listados del módulo (alimentan Sidebar y Breadcrumb Nivel 0 automáticamente).
 * Nivel 1 = Acciones hijas (registrar, actualizar/:id) para Router y AppBreadcrumbs.
 */
export const usuariosRoutes: MapeoRutasModulo = {
  modulo: 'usuarios',
  rutas: [
    {
      id: 'usuarios-fraternos',
      ruta: '/usuarios/fraternos',
      titulo: 'Padrón de Fraternos',
      accion: 'listar',
      elemento: <PadronFraternosPage />,
      allowedRoles: ['SUPER_ADMIN', 'ADMIN_FRATERNIDAD'],
      mostrarEnMenu: true,
      seccionMenu: 'Fraternos',
      icono: GroupsRoundedIcon,
      acciones: [
        {
          accion: 'registrar',
          subruta: 'registrar',
          titulo: 'Registrar Fraterno',
          elemento: <FormularioFraternoPage modoAccion="registrar" />,
        },
        {
          accion: 'actualizar',
          subruta: 'actualizar/:id',
          titulo: 'Actualizar Fraterno',
          elemento: <FormularioFraternoPage modoAccion="actualizar" />,
        },
      ],
    },
    {
      id: 'usuarios-aportes',
      ruta: '/usuarios/aportes',
      titulo: 'Estado de Aportes',
      accion: 'listar',
      elemento: <EstadoAportesPage />,
      allowedRoles: ['SUPER_ADMIN', 'ADMIN_FRATERNIDAD', 'FRATERNO'],
      mostrarEnMenu: true,
      seccionMenu: 'Fraternos',
      icono: PaymentsRoundedIcon,
    },
  ],
};
