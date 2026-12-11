import { alpha, createTheme, type Theme } from '@mui/material/styles';
import { esES as coreEsES } from '@mui/material/locale';
import { esES as pickersEsES } from '@mui/x-date-pickers/locales';
import type { ModoColor } from '@/config/env';
import { THEME_COLORS, type IdentificadorTema } from './themeColors';

/**
 * Construye una instancia de tema MUI v7 calibrada para el perfil de fraternidad
 * y el modo de color (light / dark), localizada completamente en español.
 */
export function createAppTheme(
  identificadorTema: IdentificadorTema,
  modoColor: ModoColor
): Theme {
  const perfil = THEME_COLORS[identificadorTema] ?? THEME_COLORS.default;
  const paletaActiva = perfil[modoColor];
  const esOscuro = modoColor === 'dark';

  return createTheme(
    {
      palette: {
        mode: modoColor,
        primary: {
          main: paletaActiva.primary,
        },
        secondary: {
          main: paletaActiva.secondary,
        },
        error: {
          main: paletaActiva.error,
        },
        warning: {
          main: paletaActiva.warning,
        },
        info: {
          main: paletaActiva.info,
        },
        background: {
          default: paletaActiva.backgroundDefault,
          paper: paletaActiva.backgroundPaper,
        },
        divider: esOscuro ? alpha('#FFFFFF', 0.1) : alpha('#0F172A', 0.08),
      },
      shape: {
        borderRadius: 12,
      },
      typography: {
        fontFamily:
          '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        h4: {
          fontWeight: 700,
          letterSpacing: '-0.02em',
        },
        h5: {
          fontWeight: 700,
          letterSpacing: '-0.015em',
        },
        h6: {
          fontWeight: 600,
          letterSpacing: '-0.01em',
        },
        subtitle1: {
          fontWeight: 600,
        },
        button: {
          textTransform: 'none',
          fontWeight: 600,
        },
      },
      components: {
        MuiCssBaseline: {
          styleOverrides: {
            html: {
              WebkitTapHighlightColor: 'transparent',
            },
            body: {
              overscrollBehaviorY: 'none',
              transition: 'background-color 0.25s ease, color 0.25s ease',
            },
          },
        },
        MuiButton: {
          defaultProps: {
            disableElevation: true,
          },
          styleOverrides: {
            root: {
              borderRadius: 10,
              minHeight: 42,
              paddingInline: 18,
            },
          },
        },
        MuiOutlinedInput: {
          styleOverrides: {
            root: {
              borderRadius: 10,
              // Evita zoom automático en iOS Safari al enfocar inputs en móviles (<16px dispara zoom)
              fontSize: '1rem',
            },
          },
        },
        MuiPaper: {
          styleOverrides: {
            root: {
              backgroundImage: 'none',
            },
          },
        },
      },
    },
    coreEsES,
    pickersEsES
  );
}
