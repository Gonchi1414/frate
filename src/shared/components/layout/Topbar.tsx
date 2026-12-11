import { useState, type MouseEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AppBar,
  Avatar,
  Badge,
  Box,
  ButtonBase,
  Chip,
  Divider,
  FormControl,
  IconButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Select,
  Toolbar,
  Tooltip,
  Typography,
  type SelectChangeEvent,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import MenuRoundedIcon from '@mui/icons-material/MenuRounded';
import LightModeRoundedIcon from '@mui/icons-material/LightModeRounded';
import DarkModeRoundedIcon from '@mui/icons-material/DarkModeRounded';
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import KeyboardArrowDownRoundedIcon from '@mui/icons-material/KeyboardArrowDownRounded';
import CalendarMonthRoundedIcon from '@mui/icons-material/CalendarMonthRounded';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';
import NotificationsNoneRoundedIcon from '@mui/icons-material/NotificationsNoneRounded';
import PaletteOutlinedIcon from '@mui/icons-material/PaletteOutlined';

import { useAuth, type EstadoAporteSesion } from '@/modules/auth';
import { ETIQUETAS_ROL } from '@/shared/types/roles.types';
import { useAppTheme } from '@/theme/ThemeContext';
import type { IdentificadorTema } from '@/theme/themeColors';

export interface TopbarProps {
  alAbrirMenuMovil: () => void;
}

function obtenerIniciales(nombreCompleto: string): string {
  const partes = nombreCompleto.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return 'FR';
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
  return `${partes[0][0]}${partes[1][0]}`.toUpperCase();
}

function obtenerConfiguracionChipAporte(estado: EstadoAporteSesion): {
  etiqueta: string;
  color: 'success' | 'warning' | 'error';
} {
  switch (estado) {
    case 'PENDIENTE':
      return { etiqueta: 'Aporte pendiente', color: 'warning' };
    case 'EN_MORA':
      return { etiqueta: 'Aporte en mora', color: 'error' };
    case 'AL_DIA':
    default:
      return { etiqueta: 'Aportes al día', color: 'success' };
  }
}

export function Topbar({ alAbrirMenuMovil }: TopbarProps) {
  const navegar = useNavigate();
  const { usuario, cerrarSesion } = useAuth();
  const {
    modoColor,
    alternarModoColor,
    temaActivo,
    temaPrevisualizacion,
    perfilesDisponibles,
    establecerTemaPrevisualizacion,
  } = useAppTheme();

  const [anclaMenuPerfil, setAnclaMenuPerfil] = useState<HTMLElement | null>(
    null
  );
  const menuPerfilAbierto = Boolean(anclaMenuPerfil);

  const abrirMenuPerfil = (evento: MouseEvent<HTMLElement>) => {
    setAnclaMenuPerfil(evento.currentTarget);
  };

  const cerrarMenuPerfil = () => {
    setAnclaMenuPerfil(null);
  };

  const irAMiPerfil = () => {
    cerrarMenuPerfil();
    navegar('/mi-perfil');
  };

  const manejarAlternarModoDesdeMenu = () => {
    alternarModoColor();
    cerrarMenuPerfil();
  };

  const manejarCerrarSesion = async () => {
    cerrarMenuPerfil();
    await cerrarSesion();
    navegar('/iniciar-sesion', { replace: true });
  };

  const manejarCambioPrevisualizacion = (evento: SelectChangeEvent<string>) => {
    const valor = evento.target.value;
    if (valor === '__auto__') {
      establecerTemaPrevisualizacion(null);
    } else {
      establecerTemaPrevisualizacion(valor as IdentificadorTema);
    }
  };

  const nombreUsuario = usuario?.nombreCompleto ?? 'Usuario Autenticado';
  const etiquetaRol = usuario
    ? usuario.esSuperAdmin
      ? ETIQUETAS_ROL[usuario.rol]
      : (usuario.rolFraternidad ?? ETIQUETAS_ROL[usuario.rol])
    : 'Invitado';
  const nombreFraternidad = usuario?.fraternidadNombre ?? 'Fraternidad';
  const resumen = usuario?.resumenSesion ?? {
    gestionVigente: String(new Date().getFullYear()),
    estadoAportes: 'AL_DIA' as const,
    alertasActivas: 0,
  };
  const infoAporte = obtenerConfiguracionChipAporte(resumen.estadoAportes);

  return (
    <AppBar
      position="sticky"
      color="inherit"
      elevation={0}
      sx={(tema) => ({
        borderBottom: '1px solid',
        borderColor: 'divider',
        backgroundColor: alpha(tema.palette.background.paper, 0.88),
        backdropFilter: 'blur(12px)',
      })}
    >
      <Toolbar
        sx={{
          minHeight: { xs: 64, md: 72 },
          px: { xs: 1.5, sm: 2.5, md: 3 },
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1.5,
        }}
      >
        {/* IZQUIERDA: Botón hamburguesa en móvil + Bloque de Perfil del Usuario */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
          <IconButton
            edge="start"
            onClick={alAbrirMenuMovil}
            aria-label="Abrir menú de navegación"
            sx={{ display: { xs: 'inline-flex', md: 'none' } }}
          >
            <MenuRoundedIcon />
          </IconButton>

          <ButtonBase
            onClick={abrirMenuPerfil}
            aria-controls={menuPerfilAbierto ? 'menu-perfil-usuario' : undefined}
            aria-haspopup="true"
            aria-expanded={menuPerfilAbierto ? 'true' : undefined}
            sx={(tema) => ({
              display: 'flex',
              alignItems: 'center',
              gap: 1.25,
              px: { xs: 1, sm: 1.5 },
              py: 0.75,
              borderRadius: 2.5,
              textAlign: 'left',
              minWidth: 0,
              transition: 'background-color 0.2s ease',
              '&:hover': {
                backgroundColor: alpha(tema.palette.primary.main, 0.08),
              },
            })}
          >
            <Avatar
              src={usuario?.avatarUrl}
              alt={nombreUsuario}
              sx={{
                width: 38,
                height: 38,
                bgcolor: 'primary.main',
                color: 'primary.contrastText',
                fontWeight: 700,
                fontSize: '0.9rem',
                flexShrink: 0,
              }}
            >
              {obtenerIniciales(nombreUsuario)}
            </Avatar>

            <Box sx={{ minWidth: 0, maxWidth: { xs: 155, sm: 240, md: 280 } }}>
              <Typography
                variant="subtitle2"
                noWrap
                sx={{ fontWeight: 700, lineHeight: 1.25 }}
              >
                {nombreUsuario}
              </Typography>
              <Typography
                variant="caption"
                color="text.secondary"
                noWrap
                sx={{ display: 'block', lineHeight: 1.2 }}
              >
                {etiquetaRol} • {nombreFraternidad}
              </Typography>
            </Box>

            <KeyboardArrowDownRoundedIcon
              fontSize="small"
              sx={{ color: 'text.secondary', flexShrink: 0 }}
            />
          </ButtonBase>

          {/* Menú desplegable del Perfil */}
          <Menu
            id="menu-perfil-usuario"
            anchorEl={anclaMenuPerfil}
            open={menuPerfilAbierto}
            onClose={cerrarMenuPerfil}
            transformOrigin={{ horizontal: 'left', vertical: 'top' }}
            anchorOrigin={{ horizontal: 'left', vertical: 'bottom' }}
            slotProps={{
              paper: {
                sx: {
                  mt: 1,
                  minWidth: 235,
                  borderRadius: 2.5,
                },
              },
            }}
          >
            <Box sx={{ px: 2, py: 1.25 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                {nombreUsuario}
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                {usuario?.correo}
              </Typography>
            </Box>
            <Divider />

            <MenuItem onClick={irAMiPerfil} sx={{ py: 1.25 }}>
              <ListItemIcon>
                <PersonOutlineRoundedIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText>Mi Perfil</ListItemText>
            </MenuItem>

            <MenuItem onClick={manejarAlternarModoDesdeMenu} sx={{ py: 1.25 }}>
              <ListItemIcon>
                {modoColor === 'dark' ? (
                  <LightModeRoundedIcon fontSize="small" />
                ) : (
                  <DarkModeRoundedIcon fontSize="small" />
                )}
              </ListItemIcon>
              <ListItemText>
                {modoColor === 'dark'
                  ? 'Cambiar a Modo Claro'
                  : 'Cambiar a Modo Oscuro'}
              </ListItemText>
            </MenuItem>

            <Divider />

            <MenuItem
              onClick={manejarCerrarSesion}
              sx={{ py: 1.25, color: 'error.main' }}
            >
              <ListItemIcon sx={{ color: 'error.main' }}>
                <LogoutRoundedIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText>Cerrar Sesión</ListItemText>
            </MenuItem>
          </Menu>
        </Box>

        {/* CENTRO / DERECHA: Datos clave de sesión activa + Selector SUPER_ADMIN + Alternador Claro/Oscuro */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: { xs: 0.75, sm: 1.25 },
            flexShrink: 0,
          }}
        >
          {/* Selector exclusivo de SUPER_ADMIN para previsualizar temas de fraternidades */}
          {usuario?.rol === 'SUPER_ADMIN' && (
            <FormControl
              size="small"
              sx={{
                display: { xs: 'none', lg: 'inline-flex' },
                minWidth: 195,
              }}
            >
              <Select
                value={temaPrevisualizacion ?? temaActivo}
                onChange={manejarCambioPrevisualizacion}
                aria-label="Previsualizar perfil de fraternidad"
                startAdornment={
                  <PaletteOutlinedIcon
                    fontSize="small"
                    sx={{ mr: 1, color: 'primary.main' }}
                  />
                }
                sx={{
                  borderRadius: 2,
                  fontSize: '0.82rem',
                  fontWeight: 600,
                }}
              >
                {perfilesDisponibles.map((perfil) => (
                  <MenuItem key={perfil.id} value={perfil.id}>
                    Tema: {perfil.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          )}

          {/* Gestión / Año vigente */}
          <Chip
            icon={<CalendarMonthRoundedIcon />}
            label={`Gestión ${resumen.gestionVigente}`}
            size="small"
            variant="outlined"
            sx={{
              display: { xs: 'none', sm: 'inline-flex' },
              fontWeight: 600,
              borderRadius: 2,
            }}
          />

          {/* Estado de aportes del usuario */}
          <Chip
            icon={
              resumen.estadoAportes === 'AL_DIA' ? (
                <CheckCircleOutlineRoundedIcon />
              ) : (
                <WarningAmberRoundedIcon />
              )
            }
            label={infoAporte.etiqueta}
            color={infoAporte.color}
            size="small"
            variant="outlined"
            sx={{
              display: { xs: 'none', md: 'inline-flex' },
              fontWeight: 600,
              borderRadius: 2,
            }}
          />

          {/* Alertas / Notificaciones de la sesión */}
          <Tooltip
            title={
              resumen.alertasActivas > 0
                ? `${resumen.alertasActivas} avisos activos`
                : 'Sin alertas pendientes'
            }
          >
            <IconButton aria-label="Alertas de la sesión">
              <Badge
                badgeContent={resumen.alertasActivas}
                color="error"
                invisible={resumen.alertasActivas === 0}
              >
                <NotificationsNoneRoundedIcon />
              </Badge>
            </IconButton>
          </Tooltip>

          {/* Botón rápido de alternancia Claro / Oscuro */}
          <Tooltip
            title={
              modoColor === 'dark'
                ? 'Activar Modo Claro'
                : 'Activar Modo Oscuro'
            }
          >
            <IconButton
              onClick={alternarModoColor}
              color="primary"
              aria-label="Alternar modo claro y oscuro"
              sx={(tema) => ({
                border: '1px solid',
                borderColor: 'divider',
                backgroundColor: alpha(tema.palette.primary.main, 0.08),
              })}
            >
              {modoColor === 'dark' ? (
                <LightModeRoundedIcon fontSize="small" />
              ) : (
                <DarkModeRoundedIcon fontSize="small" />
              )}
            </IconButton>
          </Tooltip>
        </Box>
      </Toolbar>
    </AppBar>
  );
}
