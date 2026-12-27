/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_PUBLIC_PATIENT_PORTAL_URL: string;
  readonly VITE_PUBLIC_WEB_URL: string;
  readonly VITE_PUBLIC_SERVER_URL: string;
  readonly VITE_PUBLIC_CDN_URL: string;
  readonly VITE_DEFAULT_USERNAME: string | undefined;
  readonly VITE_DEFAULT_PASSWORD: string | undefined;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
