import { useMemo } from 'react';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Box,
  Breadcrumbs,
  Chip,
  IconButton,
  Link,
  Tooltip,
  Typography,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import NavigateNextRoundedIcon from '@mui/icons-material/NavigateNextRounded';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import FolderOpenRoundedIcon from '@mui/icons-material/FolderOpenRounded';

import {
  ETIQUETAS_ACCION_RUTA,
  type MapeoRutasModulo,
  type TipoAccionRuta,
} from '@/shared/types/rutas.types';
import { resolverBreadcrumbDesdeMapeo } from '@/shared/utils/motorRutas';

export interface AppBreadcrumbsProps {
  /**
   * Mapeo declarativo de un módulo (`<modulo>Routes`) o colección de mapeos.
   * Resuelve automáticamente máximo 2 niveles:
   * - Nivel 0: Listado / vista raíz del módulo
   * - Nivel 1: Acción específica (registrar, actualizar, detalle, configurar)
   */
  mapeo: MapeoRutasModulo | ReadonlyArray<MapeoRutasModulo>;
}

function obtenerColorChipAccion(
  accion: TipoAccionRuta
): 'default' | 'primary' | 'secondary' | 'info' | 'warning' {
  switch (accion) {
    case 'registrar':
      return 'primary';
    case 'actualizar':
      return 'warning';
    case 'detalle':
      return 'info';
    case 'configurar':
      return 'secondary';
    case 'listar':
    default:
      return 'default';
  }
}

/**
 * Componente estandarizado de Breadcrumbs de máximo 2 niveles (Nivel 0 -> Nivel 1).
 * Distingue visualmente el tipo de acción actual y facilita regresar al listado en 1 toque.
 */
export function AppBreadcrumbs({ mapeo }: AppBreadcrumbsProps) {
  const { pathname } = useLocation();
  const navegar = useNavigate();

  const migaja = useMemo(
    () => resolverBreadcrumbDesdeMapeo(pathname, mapeo),
    [pathname, mapeo]
  );

  if (!migaja) {
    return null;
  }

  const accionActiva: TipoAccionRuta = migaja.nivel1
    ? migaja.nivel1.accion
    : migaja.nivel0.accion;

  return (
    <Box
      component="nav"
      aria-label="Ruta de navegación del módulo"
      sx={(tema) => ({
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 1.25,
        mb: { xs: 2, md: 2.75 },
        px: { xs: 1.5, sm: 2 },
        py: 1,
        borderRadius: 2.5,
        border: '1px solid',
        borderColor: 'divider',
        backgroundColor:
          tema.palette.mode === 'dark'
            ? alpha(tema.palette.background.paper, 0.7)
            : alpha(tema.palette.background.paper, 0.85),
      })}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
        {migaja.nivel1 ? (
          <Tooltip title={`Volver a ${migaja.nivel0.titulo}`}>
            <IconButton
              size="small"
              color="primary"
              onClick={() => navegar(migaja.nivel0.ruta)}
              aria-label={`Volver a ${migaja.nivel0.titulo}`}
              sx={(tema) => ({
                backgroundColor: alpha(tema.palette.primary.main, 0.1),
              })}
            >
              <ArrowBackRoundedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        ) : (
          <FolderOpenRoundedIcon
            fontSize="small"
            sx={{ color: 'primary.main', ml: 0.5, flexShrink: 0 }}
          />
        )}

        <Breadcrumbs
          maxItems={2}
          separator={<NavigateNextRoundedIcon fontSize="small" />}
          aria-label="Jerarquía de niveles del módulo"
          sx={{
            '& .MuiBreadcrumbs-ol': {
              flexWrap: 'nowrap',
            },
          }}
        >
          {/* NIVEL 0: Listado o vista base del módulo */}
          {migaja.nivel1 ? (
            <Link
              component={RouterLink}
              to={migaja.nivel0.ruta}
              underline="hover"
              color="text.secondary"
              sx={{
                fontSize: '0.875rem',
                fontWeight: 600,
                display: 'inline-block',
                maxWidth: { xs: 140, sm: 260 },
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {migaja.nivel0.titulo}
            </Link>
          ) : (
            <Typography
              color="text.primary"
              sx={{
                fontSize: '0.875rem',
                fontWeight: 700,
              }}
            >
              {migaja.nivel0.titulo}
            </Typography>
          )}

          {/* NIVEL 1 (Opcional, máximo nivel): Acción activa (Registrar, Actualizar, Detalle...) */}
          {migaja.nivel1 && (
            <Typography
              color="text.primary"
              sx={{
                fontSize: '0.875rem',
                fontWeight: 700,
                maxWidth: { xs: 165, sm: 320 },
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {migaja.nivel1.titulo}
            </Typography>
          )}
        </Breadcrumbs>
      </Box>

      {/* Distintivo semántico de la acción actual */}
      <Chip
        label={ETIQUETAS_ACCION_RUTA[accionActiva]}
        color={obtenerColorChipAccion(accionActiva)}
        size="small"
        variant={migaja.nivel1 ? 'filled' : 'outlined'}
        sx={{
          fontWeight: 700,
          fontSize: '0.72rem',
          height: 24,
        }}
      />
    </Box>
  );
}
