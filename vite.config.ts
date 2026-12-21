import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import { matchEndpoint } from './src/server/matchEndpoint.js';

/** Serves /api/match locally, so `npm run dev` needs nothing but Node. */
function localApi(): Plugin {
  const attach: Plugin['configureServer'] = (server) => {
    server.middlewares.use('/api/match', (req, res) => {
      let raw = '';
      req.on('data', (chunk) => (raw += chunk));
      req.on('end', () => {
        let body: unknown = null;
        try {
          body = JSON.parse(raw);
        } catch {
          // Leave body as null: the endpoint answers 400.
        }
        const result = matchEndpoint(body);
        res.statusCode = result.status;
        res.setHeader('content-type', 'application/json');
        res.end(JSON.stringify(result.body));
      });
    });
  };
  return {
    name: 'local-api',
    configureServer: attach,
    configurePreviewServer: attach as Plugin['configurePreviewServer'],
  };
}

export default defineConfig({ plugins: [react(), localApi()] });
