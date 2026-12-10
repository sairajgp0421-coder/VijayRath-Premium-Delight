import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

function apiServerPlugin(): Plugin {
  return {
    name: 'api-server-plugin',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (req.url && req.url.startsWith('/api')) {
          try {
            const { app } = await import('./server/index.js');
            return (app as unknown as (req: unknown, res: unknown, next: unknown) => void)(req, res, next);
          } catch (e) {
            console.error('API middleware error:', e);
            return next(e);
          }
        }
        next();
      });
    }
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), apiServerPlugin()],
  server: {
    host: true,
    port: 5173,
  },
})
