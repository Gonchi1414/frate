/**
 * Módulo centralizado de configuración y validación de variables de entorno.
 * Garantiza valores seguros por defecto y evita acoplar códigos hexadecimales en el .env.
 */

export type ModoColor = 'light' | 'dark';

export interface ConfiguracionEntorno {
  /** URL base del backend Express (ej. http://localhost:3000/api) */
  API_URL: string;
  /** Nombre completo de la aplicación */
  APP_NAME: string;
  /** Nombre corto para instalación PWA en dispositivos móviles */
  APP_SHORT_NAME: string;
  /** Identificador del perfil de tema inicial (ej. 'default', 'rebeldes', 'fanaticos') */
  THEME: string;
  /** Modo de color predeterminado antes de que el usuario elija uno */
  DEFAULT_COLOR_MODE: ModoColor;
  /** Ruta pública de la imagen de fondo para la pantalla de inicio de sesión */
  LOGIN_BG_IMAGE: string;
}

const REGEX_HEXADECIMAL = /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6}|[0-9A-Fa-f]{8})$/;

function limpiarTexto(valor: string | undefined, respaldo: string): string {
  const limpio = valor?.trim();
  return limpio && limpio.length > 0 ? limpio : respaldo;
}

function validarModoColor(valor: string | undefined): ModoColor {
  const normalizado = valor?.trim().toLowerCase();
  if (normalizado === 'dark' || normalizado === 'light') {
    return normalizado;
  }
  return 'light';
}

function validarIdentificadorTema(valor: string | undefined): string {
  const limpio = limpiarTexto(valor, 'default').toLowerCase();

  if (REGEX_HEXADECIMAL.test(limpio)) {
    console.warn(
      `[Configuración] VITE_THEME ("${limpio}") no debe contener códigos hexadecimales. Se aplicará el perfil "default".`
    );
    return 'default';
  }

  return limpio;
}

function normalizarUrlApi(valor: string | undefined): string {
  const urlBase = limpiarTexto(valor, 'http://localhost:3000/api');
  return urlBase.replace(/\/+$/, '');
}

export const ENV: Readonly<ConfiguracionEntorno> = Object.freeze({
  API_URL: normalizarUrlApi(import.meta.env.VITE_API_URL),
  APP_NAME: limpiarTexto(import.meta.env.VITE_APP_NAME, 'Gestión de Fraternidades'),
  APP_SHORT_NAME: limpiarTexto(import.meta.env.VITE_APP_SHORT_NAME, 'Fraternidades'),
  THEME: validarIdentificadorTema(import.meta.env.VITE_THEME),
  DEFAULT_COLOR_MODE: validarModoColor(import.meta.env.VITE_DEFAULT_COLOR_MODE),
  LOGIN_BG_IMAGE: limpiarTexto(
    import.meta.env.VITE_LOGIN_BG_IMAGE,
    '/assets/backgrounds/login-bg.webp'
  ),
});
