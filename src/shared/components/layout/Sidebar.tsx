import { useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Box,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  SwipeableDrawer,
  Tooltip,
  Typography,
  useMediaQuery,
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import ChevronLeftRoundedIcon from '@mui/icons-material/ChevronLeftRounded';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';

import {
  obtenerNavegacionPorRol,
  type ItemNavegacion,
} from '@/config/navigation';
import { useAuth } from '@/modules/auth';
import { useAppTheme } from '@/theme/ThemeContext';

export const ANCHO_SIDEBAR_EXPANDIDO = 268;
export const ANCHO_SIDEBAR_COLAPSADO = 80;

export interface SidebarProps {
  abiertoMovil: boolean;
  alAbrirMovil: () => void;
  alCerrarMovil: () => void;
  colapsadoEscritorio: boolean;
  alAlternarColapsoEscritorio: () => void;
}

export function Sidebar({
  abiertoMovil,
  alAbrirMovil,
  alCerrarMovil,
  colapsadoEscritorio,
  alAlternarColapsoEscritorio,
}: SidebarProps) {
  const tema = useTheme();
  const esEscritorio = useMediaQuery(tema.breakpoints.up('md'));
  const ubicacion = useLocation();
  const navegar = useNavigate();

  const { usuario } = useAuth();
  const { currentLogo, perfilActivo } = useAppTheme();

  const itemsAutorizados = useMemo(
    () => obtenerNavegacionPorRol(usuario?.rol),
    [usuario?.rol]
  );

  const seccionesAgrupadas = useMemo(() => {
    const mapa = new Map<string, ItemNavegacion[]>();
    for (const item of itemsAutorizados) {
      const lista = mapa.get(item.seccion) ?? [];
      lista.push(item);
      mapa.set(item.seccion, lista);
    }
    return Array.from(mapa.entries());
  }, [itemsAutorizados]);

  const modoCompacto = esEscritorio && colapsadoEscritorio;
  const anchoActual = modoCompacto
    ? ANCHO_SIDEBAR_COLAPSADO
    : ANCHO_SIDEBAR_EXPANDIDO;

  const manejarNavegacion = (ruta: string) => {
    navegar(ruta);
    if (!esEscritorio) {
      alCerrarMovil();
    }
  };

  const contenidoMenu = (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        backgroundColor: 'background.paper',
      }}
    >
      {/* Cabecera del Sidebar con currentLogo dinámico */}
      <Box
        sx={{
          minHeight: { xs: 64, md: 72 },
          px: modoCompacto ? 1.5 : 2.5,
          display: 'flex',
          alignItems: 'center',
          justifyContent: modoCompacto ? 'center' : 'space-between',
          gap: 1.5,
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
            overflow: 'hidden',
          }}
        >
          <Box
            component="img"
            src={currentLogo}
            alt={perfilActivo.label}
            sx={{
              height: 38,
              width: modoCompacto ? 38 : 'auto',
              maxWidth: modoCompacto ? 38 : 176,
              objectFit: 'contain',
              objectPosition: 'left center',
              flexShrink: 0,
            }}
          />
        </Box>

        {esEscritorio && !modoCompacto && (
          <Tooltip title="Contraer menú">
            <IconButton
              size="small"
              onClick={alAlternarColapsoEscritorio}
              aria-label="Contraer menú lateral"
            >
              <ChevronLeftRoundedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        )}
      </Box>

      {esEscritorio && modoCompacto && (
        <Box sx={{ display: 'flex', justifyContent: 'center', pb: 1 }}>
          <Tooltip title="Expandir menú" placement="right">
            <IconButton
              size="small"
              onClick={alAlternarColapsoEscritorio}
              aria-label="Expandir menú lateral"
            >
              <ChevronRightRoundedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      )}

      <Divider />

      {/* Lista de navegación filtrada dinámicamente por rol */}
      <Box sx={{ flex: 1, overflowY: 'auto', px: 1.5, py: 2 }}>
        {seccionesAgrupadas.map(([nombreSeccion, items]) => (
          <Box key={nombreSeccion} sx={{ mb: 2 }}>
            {!modoCompacto && (
              <Typography
                variant="caption"
                sx={{
                  px: 1.5,
                  pb: 0.75,
                  display: 'block',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  color: 'text.secondary',
                }}
              >
                {nombreSeccion}
              </Typography>
            )}

            <List disablePadding sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
              {items.map((item) => {
                const Icono = item.icono;
                const estaActivo =
                  ubicacion.pathname === item.ruta ||
                  ubicacion.pathname.startsWith(`${item.ruta}/`);

                const boton = (
                  <ListItemButton
                    selected={estaActivo}
                    onClick={() => manejarNavegacion(item.ruta)}
                    sx={{
                      borderRadius: 2.5,
                      minHeight: 46,
                      px: modoCompacto ? 1.5 : 2,
                      justifyContent: modoCompacto ? 'center' : 'flex-start',
                      transition: 'all 0.2s ease',
                      '&.Mui-selected': {
                        backgroundColor: alpha(tema.palette.primary.main, 0.14),
                        color: 'primary.main',
                        '&:hover': {
                          backgroundColor: alpha(tema.palette.primary.main, 0.2),
                        },
                        '& .MuiListItemIcon-root': {
                          color: 'primary.main',
                        },
                      },
                    }}
                  >
                    <ListItemIcon
                      sx={{
                        minWidth: modoCompacto ? 0 : 38,
                        justifyContent: 'center',
                        color: estaActivo ? 'primary.main' : 'text.secondary',
                      }}
                    >
                      <Icono fontSize="small" />
                    </ListItemIcon>
                    {!modoCompacto && (
                      <ListItemText
                        primary={item.titulo}
                        slotProps={{
                          primary: {
                            fontSize: '0.925rem',
                            fontWeight: estaActivo ? 700 : 500,
                            noWrap: true,
                          },
                        }}
                      />
                    )}
                  </ListItemButton>
                );

                return (
                  <ListItem key={item.id} disablePadding>
                    {modoCompacto ? (
                      <Tooltip title={item.titulo} placement="right">
                        {boton}
                      </Tooltip>
                    ) : (
                      boton
                    )}
                  </ListItem>
                );
              })}
            </List>
          </Box>
        ))}
      </Box>

      {/* Pie informativo con el perfil visual activo */}
      {!modoCompacto && (
        <>
          <Divider />
          <Box sx={{ p: 2 }}>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ display: 'block', fontWeight: 600 }}
            >
              {perfilActivo.label}
            </Typography>
            <Typography variant="caption" color="text.disabled">
              Plataforma Multi-Fraternidad
            </Typography>
          </Box>
        </>
      )}
    </Box>
  );

  if (esEscritorio) {
    return (
      <Drawer
        variant="permanent"
        open
        sx={{
          width: anchoActual,
          flexShrink: 0,
          transition: tema.transitions.create('width', {
            easing: tema.transitions.easing.sharp,
            duration: tema.transitions.duration.shorter,
          }),
          '& .MuiDrawer-paper': {
            width: anchoActual,
            boxSizing: 'border-box',
            borderRight: '1px solid',
            borderColor: 'divider',
            overflowX: 'hidden',
            transition: tema.transitions.create('width', {
              easing: tema.transitions.easing.sharp,
              duration: tema.transitions.duration.shorter,
            }),
          },
        }}
      >
        {contenidoMenu}
      </Drawer>
    );
  }

  return (
    <SwipeableDrawer
      variant="temporary"
      anchor="left"
      open={abiertoMovil}
      onOpen={alAbrirMovil}
      onClose={alCerrarMovil}
      ModalProps={{ keepMounted: true }}
      sx={{
        display: { xs: 'block', md: 'none' },
        '& .MuiDrawer-paper': {
          width: ANCHO_SIDEBAR_EXPANDIDO,
          boxSizing: 'border-box',
        },
      }}
    >
      {contenidoMenu}
    </SwipeableDrawer>
  );
}
