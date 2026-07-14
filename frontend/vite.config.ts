import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // Carica le env VITE_* per il mode corrente
  const env = loadEnv(mode, process.cwd(), "VITE_");
  const appEnv = env.VITE_APP_ENV ?? env.VITE_ENV_TYPE;
  const apiHost = env.VITE_API_HOST || "localhost";
  const apiPort = env.VITE_API_PORT || "22000";
  const proxyRequested = env.VITE_USE_PROXY === "true";
  if (proxyRequested && appEnv !== "local-ngrok") {
    throw new Error("VITE_USE_PROXY is supported only in local-ngrok mode");
  }
  const useProxy = proxyRequested && appEnv === "local-ngrok";

  // Costruisci target del proxy (aggiungi schema se mancante)
  const targetHost = apiHost.startsWith("http://") || apiHost.startsWith("https://")
    ? apiHost
    : `http://${apiHost}`;
  const proxyTarget = `${targetHost}:${apiPort}`;

  return ({
    server: {
      host: "::",
      port: 8080,
      hmr: {
        overlay: false,
      },
      // Configura proxy solo quando richiesto
      ...(useProxy
        ? {
            proxy: {
              // Tutte le richieste che iniziano con /api verranno proxate al backend
              // e il prefisso /api verrà rimosso (es: /api/users -> /users sul backend)
              "/api": {
                target: proxyTarget,
                changeOrigin: true,
                secure: false,
                rewrite: (path) => path.replace(/^\/api/, ""),
              },
            },
          }
        : {}),
    },
    plugins: [react(), mode === "development" && componentTagger()].filter(Boolean),
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
  });
});
