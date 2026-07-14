// Central access to Vite environment variables and API routing policy.
export const APP_ENV = import.meta.env.VITE_APP_ENV ?? import.meta.env.VITE_ENV_TYPE ?? "local-mocked";
export const API_HOST = import.meta.env.VITE_API_HOST ?? "localhost";
export const API_PORT = import.meta.env.VITE_API_PORT ?? "22000";
export const API_PROTOCOL = import.meta.env.VITE_API_PROTOCOL ?? "http";

export interface ApiEnvironment {
  appEnv: string;
  apiHost: string;
  apiPort: string;
  apiProtocol: string;
  useProxy: boolean;
}

export function resolveApiUrl(config: ApiEnvironment, pathname = ""): string {
  const normalizedPath = pathname
    ? pathname.startsWith("/")
      ? pathname
      : `/${pathname}`
    : "";

  if (config.appEnv === "local-mocked") return "";

  // /api is an internal Vite namespace used only by the local ngrok tunnel.
  if (config.appEnv === "local-ngrok" && config.useProxy) {
    return `/api${normalizedPath}`;
  }

  const hasSchema = config.apiHost.startsWith("http://") || config.apiHost.startsWith("https://");
  const host = hasSchema ? config.apiHost : `${config.apiProtocol}://${config.apiHost}`;
  return `${host}:${config.apiPort}${normalizedPath}`;
}

export function getApiBaseUrl(pathname = ""): string {
  return resolveApiUrl({
    appEnv: APP_ENV,
    apiHost: API_HOST,
    apiPort: API_PORT,
    apiProtocol: API_PROTOCOL,
    useProxy: import.meta.env.VITE_USE_PROXY === "true",
  }, pathname);
}
