/**
 * Diccionario tipado de perfiles visuales por fraternidad.
 * Centraliza paletas calibradas para Modo Claro y Modo Oscuro (alto contraste),
 * además de las rutas a logotipos vectoriales (.svg).
 */

export interface PaletaModoTema {
  primary: string;
  secondary: string;
  error: string;
  warning: string;
  info: string;
  backgroundDefault: string;
  backgroundPaper: string;
}

export interface LogosPerfilTema {
  /** Logo optimizado para fondos claros */
  light: string;
  /** Logo optimizado para fondos oscuros */
  dark: string;
}

export interface PerfilTemaFraternidad {
  /** Nombre legible de la fraternidad o perfil institucional */
  label: string;
  /** Rutas relativas hacia public/assets/logos/ */
  logos: LogosPerfilTema;
  /** Paleta calibrada para Modo Claro */
  light: PaletaModoTema;
  /** Paleta calibrada con alto contraste para Modo Oscuro */
  dark: PaletaModoTema;
}

export const THEME_COLORS = {
  default: {
    label: ' Institucional (Por Defecto)'.trim(),
    logos: {
      light: '/assets/logos/default-light.svg',
      dark: '/assets/logos/default-dark.svg',
    },
    light: {
      primary: '#1E3A8A',
      secondary: '#0D9488',
      error: '#DC2626',
      warning: '#D97706',
      info: '#0284C7',
      backgroundDefault: '#F1F5F9',
      backgroundPaper: '#FFFFFF',
    },
    dark: {
      primary: '#60A5FA',
      secondary: '#2DD4BF',
      error: '#F87171',
      warning: '#FBBF24',
      info: '#38BDF8',
      backgroundDefault: '#0B1120',
      backgroundPaper: '#131C31',
    },
  },
  rebeldes: {
    label: 'Fraternidad Rebeldes',
    logos: {
      light: '/assets/logos/rebeldes-light.svg',
      dark: '/assets/logos/rebeldes-dark.svg',
    },
    light: {
      primary: '#B71C1C',
      secondary: '#B45309',
      error: '#DC2626',
      warning: '#D97706',
      info: '#0369A1',
      backgroundDefault: '#F8F5F5',
      backgroundPaper: '#FFFFFF',
    },
    dark: {
      primary: '#F87171',
      secondary: '#FBBF24',
      error: '#FB7185',
      warning: '#FCD34D',
      info: '#38BDF8',
      backgroundDefault: '#120C0E',
      backgroundPaper: '#1E1417',
    },
  },
  fanaticos: {
    label: 'Fraternidad Fanáticos',
    logos: {
      light: '/assets/logos/fanaticos-light.svg',
      dark: '/assets/logos/fanaticos-dark.svg',
    },
    light: {
      primary: '#065F46',
      secondary: '#CA8A04',
      error: '#DC2626',
      warning: '#D97706',
      info: '#0284C7',
      backgroundDefault: '#F2F7F5',
      backgroundPaper: '#FFFFFF',
    },
    dark: {
      primary: '#34D399',
      secondary: '#FACC15',
      error: '#F87171',
      warning: '#FBBF24',
      info: '#38BDF8',
      backgroundDefault: '#0A1512',
      backgroundPaper: '#12231E',
    },
  },
} as const satisfies Record<string, PerfilTemaFraternidad>;

export type IdentificadorTema = keyof typeof THEME_COLORS;

export const LISTA_PERFILES_TEMA: ReadonlyArray<{
  id: IdentificadorTema;
  label: string;
}> = (Object.keys(THEME_COLORS) as IdentificadorTema[]).map((id) => ({
  id,
  label: THEME_COLORS[id].label,
}));

/**
 * Verifica si un identificador existe dentro de THEME_COLORS.
 */
export function existePerfilTema(valor?: string | null): valor is IdentificadorTema {
  if (!valor) return false;
  return Object.prototype.hasOwnProperty.call(THEME_COLORS, valor.trim().toLowerCase());
}

/**
 * Resuelve un identificador de fraternidad/tema válido.
 * Si el valor configurado no existe en el diccionario, aplica fallback seguro hacia 'default'.
 */
export function resolverIdentificadorTema(
  valor?: string | null,
  respaldo: IdentificadorTema = 'default'
): IdentificadorTema {
  if (!valor) return respaldo;
  const normalizado = valor.trim().toLowerCase();
  if (existePerfilTema(normalizado)) {
    return normalizado;
  }
  return respaldo;
}
