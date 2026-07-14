/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_APP_ENV?: 'local-mocked' | 'local' | 'local-ngrok' | 'test' | 'prod';
  readonly VITE_ENV_TYPE: 'local-mocked' | 'local' | 'local-ngrok' | 'test' | 'prod';
  readonly VITE_API_HOST: string; // e.g. 'localhost' or production host
  readonly VITE_API_PORT: string; // e.g. '22000'
  readonly VITE_API_PROTOCOL?: 'http' | 'https';
  readonly VITE_USE_PROXY?: 'true' | 'false';
  // add more VITE_ variables here as needed
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
