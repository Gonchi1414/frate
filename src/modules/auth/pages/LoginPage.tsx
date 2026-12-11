import { useState, type FormEvent } from 'react';
import { Navigate } from 'react-router-dom';
import {
  Alert,
  Box,
  CircularProgress,
  IconButton,
  Tooltip,
  Typography,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import LightModeRoundedIcon from '@mui/icons-material/LightModeRounded';
import DarkModeRoundedIcon from '@mui/icons-material/DarkModeRounded';
import AlternateEmailRoundedIcon from '@mui/icons-material/AlternateEmailRounded';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import LoginRoundedIcon from '@mui/icons-material/LoginRounded';

import { ENV } from '@/config/env';
import { AppBox, AppButton, AppCard, AppInput } from '@/shared/components/ui';
import { useAppTheme } from '@/theme/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useIniciarSesionMutation } from '../hooks/useIniciarSesionMutation';

export function LoginPage() {
  const { estaAutenticado, cargandoSesion } = useAuth();
  const { modoColor, alternarModoColor, currentLogo, perfilActivo } =
    useAppTheme();
  const mutacionLogin = useIniciarSesionMutation();

  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [mostrarContrasena, setMostrarContrasena] = useState(false);
  const [mensajeValidacion, setMensajeValidacion] = useState<string | null>(
    null
  );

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

  if (estaAutenticado) {
    return <Navigate to="/inicio" replace />;
  }

  const manejarEnvioFormulario = (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    setMensajeValidacion(null);

    if (!correo.trim() || !contrasena.trim()) {
      setMensajeValidacion(
        'Por favor ingrese su correo electrónico y contraseña.'
      );
      return;
    }

    mutacionLogin.mutate({
      correo: correo.trim(),
      contrasena,
    });
  };

  const errorMostrado =
    mensajeValidacion ??
    (mutacionLogin.error instanceof Error
      ? mutacionLogin.error.message
      : null);

  return (
    <AppBox
      sx={{
        position: 'relative',
        minHeight: '100dvh',
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        px: { xs: 2, sm: 3 },
        py: { xs: 4, sm: 6 },
        backgroundImage: `url("${ENV.LOGIN_BG_IMAGE}")`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        overflow: 'hidden',
      }}
    >
      <Box
        aria-hidden="true"
        sx={(tema) => ({
          position: 'absolute',
          inset: 0,
          background:
            tema.palette.mode === 'dark'
              ? `linear-gradient(135deg, ${alpha('#070B14', 0.9)} 0%, ${alpha(
                  tema.palette.background.default,
                  0.82
                )} 55%, ${alpha(tema.palette.primary.dark, 0.55)} 100%)`
              : `linear-gradient(135deg, ${alpha('#0F172A', 0.62)} 0%, ${alpha(
                  tema.palette.primary.main,
                  0.42
                )} 55%, ${alpha('#FFFFFF', 0.72)} 100%)`,
          backdropFilter: 'blur(4px)',
        })}
      />

      <Box
        sx={{
          position: 'fixed',
          top: { xs: 16, sm: 24 },
          right: { xs: 16, sm: 24 },
          zIndex: 10,
        }}
      >
        <Tooltip
          title={
            modoColor === 'dark'
              ? 'Cambiar a Modo Claro'
              : 'Cambiar a Modo Oscuro'
          }
        >
          <IconButton
            onClick={alternarModoColor}
            aria-label="Alternar modo claro u oscuro"
            sx={(tema) => ({
              width: 46,
              height: 46,
              backgroundColor: alpha(tema.palette.background.paper, 0.88),
              backdropFilter: 'blur(10px)',
              border: '1px solid',
              borderColor: 'divider',
              color: 'primary.main',
              boxShadow: '0 8px 24px rgba(0, 0, 0, 0.18)',
              '&:hover': {
                backgroundColor: tema.palette.background.paper,
              },
            })}
          >
            {modoColor === 'dark' ? (
              <LightModeRoundedIcon />
            ) : (
              <DarkModeRoundedIcon />
            )}
          </IconButton>
        </Tooltip>
      </Box>

      <AppBox
        sx={{
          position: 'relative',
          zIndex: 2,
          width: '100%',
          maxWidth: 440,
        }}
      >
        <AppCard
          relleno="amplio"
          sx={(tema) => ({
            backgroundColor: alpha(tema.palette.background.paper, 0.95),
            backdropFilter: 'blur(16px)',
            boxShadow:
              tema.palette.mode === 'dark'
                ? '0 24px 48px rgba(0, 0, 0, 0.55)'
                : '0 24px 48px rgba(15, 23, 42, 0.22)',
          })}
        >
          <AppBox
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              mb: 3,
            }}
          >
            <Box
              component="img"
              src={currentLogo}
              alt={perfilActivo.label}
              sx={{
                height: 54,
                maxWidth: 220,
                objectFit: 'contain',
                mb: 2,
              }}
            />
            <Typography variant="h5" sx={{ fontWeight: 700, mb: 0.5 }}>
              {ENV.APP_NAME}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Ingrese sus credenciales institucionales para continuar
            </Typography>
          </AppBox>

          {errorMostrado && (
            <Alert severity="error" sx={{ mb: 2.5, borderRadius: 2 }}>
              {errorMostrado}
            </Alert>
          )}

          <Box
            component="form"
            onSubmit={manejarEnvioFormulario}
            noValidate
          >
            <AppBox
              separacion="md"
              sx={{ display: 'flex', flexDirection: 'column' }}
            >
              <AppInput
                label="Correo electrónico"
                name="correo"
                type="email"
                autoComplete="email"
                placeholder="usuario@fraternidad.bo"
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
                disabled={mutacionLogin.isPending}
                required
                iconoInicio={<AlternateEmailRoundedIcon fontSize="small" />}
              />

              <AppInput
                label="Contraseña"
                name="contrasena"
                type={mostrarContrasena ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="••••••••"
                value={contrasena}
                onChange={(e) => setContrasena(e.target.value)}
                disabled={mutacionLogin.isPending}
                required
                iconoInicio={<LockOutlinedIcon fontSize="small" />}
                iconoFin={
                  <IconButton
                    size="small"
                    edge="end"
                    onClick={() => setMostrarContrasena((prev) => !prev)}
                    aria-label={
                      mostrarContrasena
                        ? 'Ocultar contraseña'
                        : 'Mostrar contraseña'
                    }
                  >
                    {mostrarContrasena ? (
                      <VisibilityOffOutlinedIcon fontSize="small" />
                    ) : (
                      <VisibilityOutlinedIcon fontSize="small" />
                    )}
                  </IconButton>
                }
              />

              <AppButton
                type="submit"
                fullWidth
                size="large"
                loading={mutacionLogin.isPending}
                textoCargando="Verificando credenciales..."
                startIcon={<LoginRoundedIcon />}
                sx={{ mt: 1 }}
              >
                Iniciar Sesión
              </AppButton>
            </AppBox>
          </Box>
        </AppCard>
      </AppBox>
    </AppBox>
  );
}
