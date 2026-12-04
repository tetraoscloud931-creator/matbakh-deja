import { defineConfig, type Plugin } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { validateMenuChanges, writeMenuOverrides } from './scripts/menuChangesFile.mjs';

/**
 * Lets the local dashboard write straight into `src/data/menuOverrides.ts`.
 * Dev-only: the deployed site is static, so the dashboard falls back to
 * exporting the changes file there.
 */
function menuSavePlugin(): Plugin {
  return {
    name: 'matbakh-menu-save',
    configureServer(server) {
      server.middlewares.use('/__menu/save', (request, response) => {
        if (request.method !== 'POST') {
          response.statusCode = 405;
          response.end('Use POST');
          return;
        }

        let body = '';
        request.on('data', (chunk) => {
          body += chunk;
          if (body.length > 250_000) request.destroy();
        });
        request.on('end', async () => {
          response.setHeader('content-type', 'application/json; charset=utf-8');
          try {
            const changes = validateMenuChanges(JSON.parse(body));
            const revision = new Date().toISOString();
            await writeMenuOverrides(server.config.root, changes, revision);
            response.end(JSON.stringify({ ok: true, count: changes.length, revision }));
          } catch (error) {
            response.statusCode = 400;
            const message = error instanceof Error ? error.message : String(error);
            response.end(JSON.stringify({ ok: false, error: message }));
          }
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), menuSavePlugin()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    css: true,
  },
});
