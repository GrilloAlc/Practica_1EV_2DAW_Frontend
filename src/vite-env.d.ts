/// <reference types="vite/client" />

// Variables de entorno del frontend (ver "Variables de entorno" en el README)
interface ImportMetaEnv {
  readonly VITE_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
