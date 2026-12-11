import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { CssBaseline, ThemeProvider } from '@mui/material';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';
import 'dayjs/locale/es';

import { ENV, type ModoColor } from '@/config/env';
import {
  existePerfilTema,
  LISTA_PERFILES_TEMA,
  resolverIdentificadorTema,
  THEME_COLORS,
  type IdentificadorTema,
  type PerfilTemaFraternidad,
} from './themeColors';
import { createAppTheme } from './createAppTheme';

dayjs.locale('es');

const CLAVE_STORAGE_MODO_COLOR = 'fraternidades_modo_color';

function leerModoColorInicial(): ModoColor {
  if (typeof window === 'undefined') {
    return ENV.DEFAULT_COLOR_MODE;
  }
  const guardado = window.localStorage.getItem(CLAVE_STORAGE_MODO_COLOR);
  if (guardado === 'light' || guardado === 'dark') {
    return guardado;
  }
  return ENV.DEFAULT_COLOR_MODE;
}

export interface ContextoTemaValor {
  /** Identificador del perfil actualmente renderizado */
  temaActivo: IdentificadorTema;
  /** Objeto completo del perfil activo (label, logos, paletas) */
  perfilActivo: PerfilTemaFraternidad;
  /** Modo visual actual ('light' | 'dark') */
  modoColor: ModoColor;
  /** Ruta del logo vectorial sincronizado automáticamente con el perfil y modo actual */
  currentLogo: string;
  /** Perfil en previsualización temporal por SUPER_ADMIN (null si no hay previsualización) */
  temaPrevisualizacion: IdentificadorTema | null;
  /** Lista disponible de perfiles para el selector de SUPER_ADMIN */
  perfilesDisponibles: typeof LISTA_PERFILES_TEMA;
  /** Alterna entre modo claro y oscuro guardando preferencia en localStorage */
  alternarModoColor: () => void;
  /** Define explícitamente el modo claro u oscuro */
  establecerModoColor: (nuevoModo: ModoColor) => void;
  /** Sincroniza el tema con la fraternidad del usuario autenticado (o restaura VITE_THEME al cerrar sesión) */
  sincronizarTemaFraternidadUsuario: (identificadorFraternidad?: string | null) => void;
  /** Permite al rol SUPER_ADMIN previsualizar cualquier perfil de fraternidad */
  establecerTemaPrevisualizacion: (identificador: IdentificadorTema | null) => void;
}

const ThemeContext = createContext<ContextoTemaValor | undefined>(undefined);

export interface ProveedorTemaProps {
  children: ReactNode;
}

export function AppThemeProvider({ children }: ProveedorTemaProps) {
  const temaBaseEntorno = useMemo(
    () => resolverIdentificadorTema(ENV.THEME, 'default'),
    []
  );

  const [modoColor, setModoColor] = useState<ModoColor>(leerModoColorInicial);
  const [temaFraternidadUsuario, setTemaFraternidadUsuario] =
    useState<IdentificadorTema | null>(null);
  const [temaPrevisualizacion, setTemaPrevisualizacion] =
    useState<IdentificadorTema | null>(null);

  // Prioridad de resolución: 1) Previsualización SUPER_ADMIN -> 2) Fraternidad del usuario -> 3) VITE_THEME -> 'default'
  const temaActivo: IdentificadorTema =
    temaPrevisualizacion ?? temaFraternidadUsuario ?? temaBaseEntorno;

  const perfilActivo = THEME_COLORS[temaActivo];
  const currentLogo = perfilActivo.logos[modoColor];

  const muiTheme = useMemo(
    () => createAppTheme(temaActivo, modoColor),
    [temaActivo, modoColor]
  );

  const establecerModoColor = useCallback((nuevoModo: ModoColor) => {
    setModoColor(nuevoModo);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(CLAVE_STORAGE_MODO_COLOR, nuevoModo);
    }
  }, []);

  const alternarModoColor = useCallback(() => {
    setModoColor((anterior) => {
      const siguiente: ModoColor = anterior === 'light' ? 'dark' : 'light';
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(CLAVE_STORAGE_MODO_COLOR, siguiente);
      }
      return siguiente;
    });
  }, []);

  const sincronizarTemaFraternidadUsuario = useCallback(
    (identificadorFraternidad?: string | null) => {
      if (!identificadorFraternidad) {
        setTemaFraternidadUsuario(null);
        setTemaPrevisualizacion(null);
        return;
      }

      const normalizado = identificadorFraternidad.trim().toLowerCase();
      if (existePerfilTema(normalizado)) {
        setTemaFraternidadUsuario(normalizado);
      } else {
        // Si la fraternidad del usuario no existe en THEME_COLORS, conserva el tema base configurado
        setTemaFraternidadUsuario(null);
      }
    },
    []
  );

  const establecerTemaPrevisualizacion = useCallback(
    (identificador: IdentificadorTema | null) => {
      setTemaPrevisualizacion(identificador);
    },
    []
  );

  // Sincroniza dinámicamente <meta name="theme-color"> y el título del documento para dispositivos móviles (PWA)
  useEffect(() => {
    if (typeof document === 'undefined') return;

    document.title = ENV.APP_NAME;

    let etiquetaThemeColor = document.querySelector<HTMLMetaElement>(
      'meta[name="theme-color"]'
    );
    if (!etiquetaThemeColor) {
      etiquetaThemeColor = document.createElement('meta');
      etiquetaThemeColor.name = 'theme-color';
      document.head.appendChild(etiquetaThemeColor);
    }
    etiquetaThemeColor.setAttribute('content', muiTheme.palette.primary.main);
  }, [muiTheme.palette.primary.main]);

  const valorContexto = useMemo<ContextoTemaValor>(
    () => ({
      temaActivo,
      perfilActivo,
      modoColor,
      currentLogo,
      temaPrevisualizacion,
      perfilesDisponibles: LISTA_PERFILES_TEMA,
      alternarModoColor,
      establecerModoColor,
      sincronizarTemaFraternidadUsuario,
      establecerTemaPrevisualizacion,
    }),
    [
      temaActivo,
      perfilActivo,
      modoColor,
      currentLogo,
      temaPrevisualizacion,
      alternarModoColor,
      establecerModoColor,
      sincronizarTemaFraternidadUsuario,
      establecerTemaPrevisualizacion,
    ]
  );

  return (
    <ThemeContext.Provider value={valorContexto}>
      <ThemeProvider theme={muiTheme}>
        <CssBaseline />
        <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="es">
          {children}
        </LocalizationProvider>
      </ThemeProvider>
    </ThemeContext.Provider>
  );
}

export function useAppTheme(): ContextoTemaValor {
  const contexto = useContext(ThemeContext);
  if (!contexto) {
    throw new Error('useAppTheme debe utilizarse dentro de un <AppThemeProvider>.');
  }
  return contexto;
}
