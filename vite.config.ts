import { defineConfig, type Plugin } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import {
  validateMenuChanges,
  validateMenuPhotos,
  writeMenuOverrides,
} from './scripts/menuChangesFile.mjs';

/**
 * Lets the local dashboard write straight into `src/data/menuOverrides.json`
 * and `public/dishes/`. Dev-only: the deployed site is static, so the dashboard
 * falls back to exporting the changes file there.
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
          if (body.length > 8_000_000) request.destroy();
        });
        request.on('end', async () => {
          response.setHeader('content-type', 'application/json; charset=utf-8');
          try {
            const payload = JSON.parse(body);
            const changes = validateMenuChanges(payload);
            const photos = validateMenuPhotos(payload);
            const revision = new Date().toISOString();
            const saved = await writeMenuOverrides(server.config.root, changes, revision, photos);
            response.end(
              JSON.stringify({
                ok: true,
                count: changes.length,
                revision,
                photos: saved.photos,
              }),
            );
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
