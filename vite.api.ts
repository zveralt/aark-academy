import fs from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';
import { handleInquiry } from './lib/inquiries/store';
import { handlePortal } from './lib/lms/portal';
import { handleBatches, handleCategories, handleRegister } from './lib/lms/catalog';
import { handleTutorLive } from './lib/integrations/retell/live';
import { handleTutor } from './lib/integrations/retell/handler';
import { handleReadiness } from './lib/readiness';

export function apiDevPlugin(): Plugin {
  return {
    name: 'aark-api',
    configureServer(server) {
      const envFile = path.join(server.config.envDir || process.cwd(), '.env');
      if (fs.existsSync(envFile)) {
        for (const line of fs.readFileSync(envFile, 'utf8').split(/\n/)) {
          const match = line.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
          if (!match) continue;
          const value = match[2].trim().replace(/^["']|["']$/g, '');
          if (value && !process.env[match[1]]) process.env[match[1]] = value;
        }
      }
      server.middlewares.use(async (req, res, next) => {
        const url = req.url?.split('?')[0] ?? '';
        if (!url.startsWith('/api/')) return next();

        const chunks: Buffer[] = [];
        for await (const chunk of req) chunks.push(Buffer.from(chunk));
        const request = new Request(`http://localhost${req.url}`, {
          method: req.method,
          headers: req.headers as HeadersInit,
          body: req.method === 'GET' || req.method === 'HEAD' ? undefined : Buffer.concat(chunks),
        });

        try {
          const response = url === '/api/inquiries'
            ? await handleInquiry(request)
              : url === '/api/tutor'
              ? await handleTutor(request)
              : url === '/api/tutor-live'
              ? await handleTutorLive(request)
              : url === '/api/readiness'
                ? handleReadiness(request)
              : url === '/api/lms/portal'
                ? handlePortal()
                      : url === '/api/lms/categories'
                        ? await handleCategories(request)
                        : url === '/api/lms/batches'
                          ? await handleBatches(request)
                          : url === '/api/lms/register'
                            ? await handleRegister(request)
                : new Response(JSON.stringify({ error: 'Not found.' }), {
                    status: 404,
                    headers: { 'content-type': 'application/json' },
                  });
          res.statusCode = response.status;
          const setCookies = typeof response.headers.getSetCookie === 'function' ? response.headers.getSetCookie() : [];
          response.headers.forEach((value, key) => {
            if (key.toLowerCase() === 'set-cookie') return;
            res.setHeader(key, value);
          });
          if (setCookies.length) res.setHeader('set-cookie', setCookies);
          if (response.body && (response.headers.get('content-type') ?? '').startsWith('text/event-stream')) {
            // Stream Server-Sent Events as they come (the live tutor transcript).
            const reader = response.body.getReader();
            req.on('close', () => void reader.cancel());
            for (let chunk = await reader.read(); !chunk.done; chunk = await reader.read()) res.write(chunk.value);
            res.end();
            return;
          }
          res.end(Buffer.from(await response.arrayBuffer()));
        } catch {
          res.statusCode = 500;
          res.setHeader('content-type', 'application/json');
          res.end(JSON.stringify({ error: 'The request failed.' }));
        }
      });
    },
  };
}
