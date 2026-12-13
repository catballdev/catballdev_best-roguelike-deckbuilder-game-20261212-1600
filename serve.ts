// Local static server for Ember Archive (Node 22 stdlib only).
// Usage: node serve.ts [--port 8080]

import { createReadStream, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const GAME_DIR = resolve(fileURLToPath(new URL('./game', import.meta.url)));

const CONTENT_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.wav': 'audio/wav',
  '.txt': 'text/plain; charset=utf-8',
};

function parsePort(argv: string[]): number {
  const idx = argv.indexOf('--port');
  if (idx === -1) return 8080;
  const val = Number(argv[idx + 1]);
  return Number.isInteger(val) && val > 0 && val < 65536 ? val : 8080;
}

const port = parsePort(process.argv.slice(2));

createServer((req, res) => {
  const reqUrl = new URL(req.url ?? '/', 'http://127.0.0.1');
  let relPath: string;
  try {
    relPath = decodeURIComponent(reqUrl.pathname);
  } catch {
    res.writeHead(400).end('Bad Request');
    return;
  }
  if (relPath.endsWith('/')) relPath += 'index.html';
  const absPath = resolve(join(GAME_DIR, normalize(relPath)));
  if (absPath !== GAME_DIR && !absPath.startsWith(GAME_DIR + sep)) {
    res.writeHead(403).end('Forbidden');
    return;
  }
  try {
    const info = statSync(absPath);
    if (!info.isFile()) {
      res.writeHead(404).end('Not Found');
      return;
    }
    const type = CONTENT_TYPES[extname(absPath).toLowerCase()] ?? 'application/octet-stream';
    res.writeHead(200, {
      'content-type': type,
      'content-length': info.size,
      'cache-control': 'no-store',
    });
    createReadStream(absPath).pipe(res);
  } catch {
    res.writeHead(404).end('Not Found');
  }
}).listen(port, '127.0.0.1', () => {
  console.log(`Ember Archive serving game/ on http://127.0.0.1:${port}`);
});
