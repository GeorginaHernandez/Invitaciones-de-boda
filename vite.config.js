import { defineConfig } from 'vite';
import fs from 'fs';
import path from 'path';

function mainUserPersistencePlugin() {
  const stateFilePath = path.resolve(process.cwd(), 'public', 'main-user-state.json');

  return {
    name: 'main-user-persistence',
    configureServer(server) {
      server.middlewares.use('/api/main-state', (req, res) => {
        if (req.method === 'GET') {
          res.setHeader('Content-Type', 'application/json');
          if (fs.existsSync(stateFilePath)) {
            try {
              const content = fs.readFileSync(stateFilePath, 'utf-8');
              res.end(content);
              return;
            } catch (e) {}
          }
          res.end(JSON.stringify({}));
          return;
        }

        if (req.method === 'POST') {
          let body = '';
          req.on('data', (chunk) => {
            body += chunk.toString();
          });
          req.on('end', () => {
            try {
              const dir = path.dirname(stateFilePath);
              if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir, { recursive: true });
              }

              let incoming = null;
              try {
                incoming = JSON.parse(body);
              } catch (e) {}

              // If it's a guest RSVP notification, merge with existing state without clobbering admin template
              if (incoming && incoming.isGuestRsvp && fs.existsSync(stateFilePath)) {
                try {
                  const existing = JSON.parse(fs.readFileSync(stateFilePath, 'utf-8'));
                  if (Array.isArray(incoming.rsvpConfirmations)) {
                    existing.rsvpConfirmations = incoming.rsvpConfirmations;
                  }
                  existing.updatedAt = Date.now();
                  fs.writeFileSync(stateFilePath, JSON.stringify(existing), 'utf-8');
                  res.setHeader('Content-Type', 'application/json');
                  res.end(JSON.stringify({ ok: true, mergedRsvp: true }));
                  return;
                } catch (mergeErr) {}
              }

              // Authoritative save from administrator or studio:
              fs.writeFileSync(stateFilePath, body, 'utf-8');
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ ok: true }));
            } catch (err) {
              res.statusCode = 500;
              res.end(JSON.stringify({ ok: false, error: err.message }));
            }
          });
          return;
        }

        res.statusCode = 405;
        res.end();
      });
    }
  };
}

export default defineConfig({
  base: './',
  root: '.',
  publicDir: 'public',
  plugins: [mainUserPersistencePlugin()],
  server: {
    host: true,
    port: 3000,
    open: false
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets'
  }
});
