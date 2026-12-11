import { useMemo } from 'react';
import { BrowserRouter, Navigate, useRoutes } from 'react-router-dom';

import { REGISTRO_RUTAS_MODULOS } from '@/config/navigation';
import { MainLayout } from '@/shared/components/layout/MainLayout';
import { construirRouteObjectsDesdeMapeos } from '@/shared/utils/motorRutas';
import { RutaProtegida } from './RutaProtegida';

/**
 * Ensamblador 100% automático de rutas.
 * Lee `REGISTRO_RUTAS_MODULOS` desde `navigation.ts` y genera todas las rutas
 * públicas, rutas Nivel 0 y acciones Nivel 1 con sus respectivos permisos.
 */
function RutasModularesAutomaticas() {
  const { rutasPublicas, rutasPrivadas } = useMemo(
    () => construirRouteObjectsDesdeMapeos(REGISTRO_RUTAS_MODULOS),
    []
  );

  return useRoutes([
    ...rutasPublicas,
    {
      element: <RutaProtegida />,
      children: [
        {
          element: <MainLayout />,
          children: rutasPrivadas,
        },
      ],
    },
    {
      path: '*',
      element: <Navigate to="/inicio" replace />,
    },
  ]);
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <RutasModularesAutomaticas />
    </BrowserRouter>
  );
}
