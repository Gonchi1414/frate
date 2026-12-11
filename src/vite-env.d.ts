/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL?: string;
  readonly VITE_APP_NAME?: string;
  readonly VITE_APP_SHORT_NAME?: string;
  readonly VITE_THEME?: string;
  readonly VITE_DEFAULT_COLOR_MODE?: string;
  readonly VITE_LOGIN_BG_IMAGE?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
