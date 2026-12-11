import { matchPath, type RouteObject } from 'react-router-dom';
import type { ComponentType } from 'react';
import type { SvgIconProps } from '@mui/material';

import { RutaProtegida } from '@/routes/RutaProtegida';
import type { RolUsuario } from '@/shared/types/roles.types';
import type {
  DefinicionRutaNivel0,
  MapeoRutasModulo,
  MigajaResuelta,
  SeccionMenuNavegacion,
  TipoAccionRuta,
} from '@/shared/types/rutas.types';

export interface ItemMenuGenerado {
  id: string;
  titulo: string;
  ruta: string;
  modulo: string;
  seccion: SeccionMenuNavegacion;
  icono: ComponentType<SvgIconProps>;
  allowedRoles: ReadonlyArray<RolUsuario>;
}

function unirRutas(rutaBase: string, subruta: string): string {
  const baseLimpia = rutaBase.replace(/\/+$/, '');
  const subLimpia = subruta.replace(/^\/+/, '');
  return `${baseLimpia}/${subLimpia}`;
}

/**
 * Construye una URL concreta reemplazando parámetros dinámicos (ej. ':id')
 * a partir de una ruta Nivel 0 y una acción Nivel 1 definida en el mapeo del módulo.
 */
export function construirRutaAccion(
  rutaNivel0: DefinicionRutaNivel0,
  accionBuscada: Exclude<TipoAccionRuta, 'listar'>,
  parametros?: Record<string, string | number>
): string {
  const definicionAccion = rutaNivel0.acciones?.find(
    (a) => a.accion === accionBuscada
  );
  if (!definicionAccion) {
    return rutaNivel0.ruta;
  }

  let rutaCompleta = unirRutas(rutaNivel0.ruta, definicionAccion.subruta);
  if (parametros) {
    for (const [clave, valor] of Object.entries(parametros)) {
      rutaCompleta = rutaCompleta.replace(
        `:${clave}`,
        encodeURIComponent(String(valor))
      );
    }
  }
  return rutaCompleta;
}

/**
 * Extrae automáticamente los ítems del Sidebar a partir de los mapeos `<modulo>Routes.tsx`.
 * Solo toma rutas de Nivel 0 con `mostrarEnMenu: true` e `icono` definido.
 */
export function extraerMenuDesdeMapeos(
  mapeos: ReadonlyArray<MapeoRutasModulo>
): ItemMenuGenerado[] {
  const items: ItemMenuGenerado[] = [];

  for (const mapeo of mapeos) {
    for (const rutaNivel0 of mapeo.rutas) {
      if (rutaNivel0.mostrarEnMenu && rutaNivel0.icono) {
        items.push({
          id: rutaNivel0.id,
          titulo: rutaNivel0.titulo,
          ruta: rutaNivel0.ruta,
          modulo: mapeo.modulo,
          seccion: rutaNivel0.seccionMenu ?? 'General',
          icono: rutaNivel0.icono,
          allowedRoles: rutaNivel0.allowedRoles,
        });
      }
    }
  }

  return items;
}

/**
 * Convierte automáticamente los mapeos `<modulo>Routes.tsx` en `RouteObject[]`
 * listos para React Router v7 (rutas públicas y rutas privadas Nivel 0 + Nivel 1 con RBAC).
 */
export function construirRouteObjectsDesdeMapeos(
  mapeos: ReadonlyArray<MapeoRutasModulo>
): {
  rutasPublicas: RouteObject[];
  rutasPrivadas: RouteObject[];
} {
  const rutasPublicas: RouteObject[] = [];
  const rutasPrivadas: RouteObject[] = [];

  for (const mapeo of mapeos) {
    if (mapeo.rutasPublicas) {
      for (const pub of mapeo.rutasPublicas) {
        rutasPublicas.push({
          path: pub.ruta,
          element: pub.elemento,
        });
      }
    }

    for (const nivel0 of mapeo.rutas) {
      // Ruta Nivel 0 (Listado / Vista raíz del módulo)
      rutasPrivadas.push({
        path: nivel0.ruta,
        element: (
          <RutaProtegida allowedRoles={nivel0.allowedRoles}>
            {nivel0.elemento}
          </RutaProtegida>
        ),
      });

      // Sub-rutas Nivel 1 (Registrar, Actualizar, Detalle, etc.)
      if (nivel0.acciones) {
        for (const nivel1 of nivel0.acciones) {
          const rolesEfectivos = nivel1.allowedRoles ?? nivel0.allowedRoles;
          rutasPrivadas.push({
            path: unirRutas(nivel0.ruta, nivel1.subruta),
            element: (
              <RutaProtegida allowedRoles={rolesEfectivos}>
                {nivel1.elemento}
              </RutaProtegida>
            ),
          });
        }
      }
    }
  }

  return { rutasPublicas, rutasPrivadas };
}

/**
 * Resuelve la jerarquía de Breadcrumb (máximo 2 niveles: Nivel 0 -> Nivel 1)
 * comparando `pathname` contra uno o varios mapeos de rutas.
 */
export function resolverBreadcrumbDesdeMapeo(
  pathname: string,
  entradaMapeo: MapeoRutasModulo | ReadonlyArray<MapeoRutasModulo>
): MigajaResuelta | null {
  const listaMapeos: ReadonlyArray<MapeoRutasModulo> = Array.isArray(
    entradaMapeo
  )
    ? entradaMapeo
    : [entradaMapeo as MapeoRutasModulo];

  for (const mapeo of listaMapeos) {
    for (const nivel0 of mapeo.rutas) {
      // 1. Verificar primero coincidencia exacta en acciones de Nivel 1
      if (nivel0.acciones) {
        for (const nivel1 of nivel0.acciones) {
          const patronNivel1 = unirRutas(nivel0.ruta, nivel1.subruta);
          const coincidenciaNivel1 = matchPath(
            { path: patronNivel1, end: true },
            pathname
          );

          if (coincidenciaNivel1) {
            return {
              modulo: mapeo.modulo,
              nivel0: {
                titulo: nivel0.titulo,
                ruta: nivel0.ruta,
                accion: nivel0.accion ?? 'listar',
              },
              nivel1: {
                titulo: nivel1.titulo,
                rutaActual: pathname,
                accion: nivel1.accion,
                parametros: coincidenciaNivel1.params,
              },
            };
          }
        }
      }

      // 2. Verificar coincidencia exacta en Nivel 0
      const coincidenciaNivel0 = matchPath(
        { path: nivel0.ruta, end: true },
        pathname
      );

      if (coincidenciaNivel0) {
        return {
          modulo: mapeo.modulo,
          nivel0: {
            titulo: nivel0.titulo,
            ruta: nivel0.ruta,
            accion: nivel0.accion ?? 'listar',
          },
          nivel1: null,
        };
      }
    }
  }

  return null;
}
