// 在自己电脑上预览：npm start，改了文件会自动刷新。
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { ROOT, manifest } from './scan.mjs';

const PORT = Number(process.env.PORT) || 8420;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg' };

createServer(async (req, res) => {
  const send = (code, type, body) => { res.writeHead(code, { 'content-type': `${type}; charset=utf-8`, 'cache-control': 'no-store' }); res.end(body); };
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (path === '/manifest.json') return send(200, 'application/json', JSON.stringify(await manifest({ local: true })));
    const rel = path === '/' ? 'site/index.html' : normalize(path).replace(/^[/\\]+/, '');
    if (!['site', 'room'].includes(rel.split(sep)[0])) return send(404, 'text/plain', '没有这个文件');
    send(200, MIME[extname(rel)] ?? 'application/octet-stream', await readFile(join(ROOT, rel)));
  } catch (e) { send(e.code === 'ENOENT' ? 404 : 500, 'text/plain', e.code === 'ENOENT' ? '没有这个文件' : String(e.message)); }
}).on('error', (e) => {
  console.error(e.code === 'EADDRINUSE' ? `${PORT} 这个端口已经有程序在用。可能房间已经开着了：http://localhost:${PORT}` : e.message);
  process.exit(1);
}).listen(PORT, '127.0.0.1', () => console.log(`房间开好了：http://localhost:${PORT}`));
