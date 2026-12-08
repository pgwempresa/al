// Servidor local só para testes (na Vercel não é usado): serve public/ e as funções de api/ como a Vercel faz.
//   PAY_API_URL=... PAY_PUBLIC_KEY=... PAY_SECRET_KEY=... node dev.mjs   → http://localhost:3000
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const raiz = path.dirname(fileURLToPath(import.meta.url));
const pub = path.join(raiz, 'public');
const PORT = Number(process.env.PORT || 3000);
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json',
  '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.ico': 'image/x-icon' };
const REWRITES = { '/up': '/base', '/oferta': '/base' };

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  let p = decodeURIComponent(url.pathname);
  if (p.startsWith('/api/')) {
    const nome = p.slice(5).replace(/\/$/, '');
    const arq = path.join(raiz, 'api', nome + '.js');
    if (!/^[a-z]+$/.test(nome) || !fs.existsSync(arq)) { res.writeHead(404); return res.end('{}'); }
    let corpo = '';
    for await (const c of req) corpo += c;
    req.query = Object.fromEntries(url.searchParams);
    try { req.body = corpo && /json/.test(req.headers['content-type'] || '') ? JSON.parse(corpo) : corpo; } catch { req.body = corpo; }
    res.status = c => { res.statusCode = c; return res; };
    res.json = o => { if (!res.getHeader('Content-Type')) res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.end(JSON.stringify(o)); return res; };
    try { const mod = await import(pathToFileURL(arq).href); return await mod.default(req, res); } catch (e) { console.error(e); res.statusCode = 500; return res.end('{}'); }
  }
  p = REWRITES[p] || p;
  if (p.endsWith('/')) p += 'index';
  let arq = path.join(pub, p);
  if (!arq.startsWith(pub)) { res.writeHead(403); return res.end(); }
  if (!path.extname(arq) && fs.existsSync(arq + '.html')) arq += '.html';
  if (!fs.existsSync(arq) || fs.statSync(arq).isDirectory()) { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('404'); }
  res.writeHead(200, { 'Content-Type': TIPOS[path.extname(arq).toLowerCase()] || 'application/octet-stream' });
  fs.createReadStream(arq).pipe(res);
}).listen(PORT, () => console.log('http://localhost:' + PORT));
