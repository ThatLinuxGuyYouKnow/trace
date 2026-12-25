import http from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { investigate } from './investigate.js';

const root = fileURLToPath(new URL('.', import.meta.url));
if (existsSync(join(root, '.env'))) {
  for (const line of readFileSync(join(root, '.env'), 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml' };

http.createServer(async (req, res) => {
  const json = (code, obj) => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(obj)); };
  if (req.method === 'POST' && req.url === '/api/investigate') {
    let body = '';
    for await (const c of req) { body += c; if (body.length > 1e5) return json(413, { error: 'Too large' }); }
    try {
      const { claim = '', url = '' } = JSON.parse(body || '{}');
      if (!claim.trim() && !url.trim()) return json(400, { error: 'Provide a claim or a link.' });
      if (url.trim() && !/^https?:\/\//i.test(url.trim())) return json(400, { error: 'Link must start with http:// or https://' });
      json(200, await investigate({ claim: claim.trim(), url: url.trim() }, process.env));
    } catch (e) { json(500, { error: e.message }); }
    return;
  }
  const p = req.url.split('?')[0] === '/' ? '/index.html' : req.url.split('?')[0];
  const file = join(root, 'public', normalize(p).replace(/^(\.\.[/\\])+/, ''));
  if (!file.startsWith(join(root, 'public')) || !existsSync(file)) { res.writeHead(404); return res.end('Not found'); }
  res.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream' });
  res.end(readFileSync(file));
}).listen(process.env.PORT || 3000, () => console.log('Trace on http://localhost:' + (process.env.PORT || 3000)));
