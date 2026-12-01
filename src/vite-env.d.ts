/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_DASHBOARD_SETUP_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
