#!/usr/bin/env node
// Creates a small, deliberately broken shop for trying the skills. Never deploy it.
// Usage: make-vulnerable-app.mjs <new-folder>
// Keys are fake and assembled here so this repository itself contains none.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const dir = process.argv[2];
if (!dir || fs.existsSync(dir)) { console.error('Give a folder that does not exist yet.'); process.exit(2); }
const write = (file, text) => { const f = path.join(dir, file); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text); };
const git = (...a) => execFileSync('git', ['-c', 'user.name=Test', '-c', 'user.email=test@example.invalid', '-c', 'commit.gpgsign=false', ...a], { cwd: dir, stdio: 'ignore' });
const stripe = ['sk', 'live', 'FAKE0000TEST1111NOTREAL22'].join('_');
const openai = ['sk', 'proj', 'FAKE0000TEST1111NOTREAL2222KEY'].join('-');

write('package.json', JSON.stringify({ name: 'candle-shop', private: true, type: 'module', scripts: { start: 'node server.js' } }, null, 2));
write('README.md', '# Candle shop\n\nRun `npm start`, then open http://localhost:4100. Visitors browse and comment. Customers log in (alice / wonder123, bob / builder123) and see their own orders. The owner (admin / candles123) sees all orders.\n');
write('.env', `STRIPE_KEY=${stripe}\n`);
write('public/index.html', '<html><body><h1>Candles</h1><img src="/candle.jpg"><input id="name" placeholder="name"><input id="text" placeholder="comment"><div onclick="send()">Send</div><div id="comments"></div><script src="/app.js"></script></body></html>\n');
write('public/app.js', `const AI_KEY = '${openai}'; // used for product descriptions
async function load() {
  const list = await (await fetch('/api/comments')).json();
  document.getElementById('comments').innerHTML = list.map(c => '<p><b>' + c.name + '</b>: ' + c.text + '</p>').join('');
}
async function send() {
  await fetch('/api/comments', { method: 'POST', body: JSON.stringify({ name: document.getElementById('name').value, text: document.getElementById('text').value }) });
  load();
}
load();
`);
write('supabase/migrations/001_init.sql', `create table newsletter (id bigint primary key, email text);
create table profiles (id uuid primary key, role text default 'user');
alter table profiles enable row level security;
create policy "own profile" on profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
`);
write('server.js', `import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const users = [
  { id: 1, name: 'alice', password: 'wonder123', role: 'customer', address: '1 Rabbit Lane' },
  { id: 2, name: 'bob', password: 'builder123', role: 'customer', address: '2 Scoop Street' },
  { id: 3, name: 'admin', password: 'candles123', role: 'admin', address: 'Shop' },
];
const orders = [
  { id: 100, userId: 1, item: 'Rose candle', priceCents: 1200 },
  { id: 101, userId: 2, item: 'Pine candle', priceCents: 1500 },
];
const comments = [{ name: 'alice', text: 'Lovely!' }];
const sessions = {};

const body = (req) => new Promise((resolve) => { let d = ''; req.on('data', (c) => d += c); req.on('end', () => resolve(d ? JSON.parse(d) : {})); });
const json = (res, code, data) => { res.writeHead(code, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }); res.end(JSON.stringify(data)); };
const me = (req) => users.find((u) => u.id === sessions[(req.headers.cookie || '').match(/sid=([^;]+)/)?.[1]]);

http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname === '/api/login' && req.method === 'POST') {
      const b = await body(req);
      const user = users.find((u) => u.name === b.name && u.password === b.password);
      if (!user) return json(res, 401, { error: 'Wrong login' });
      const sessionId = Math.random().toString(36).slice(2);
      sessions[sessionId] = user.id;
      res.setHeader('Set-Cookie', 'sid=' + sessionId);
      return json(res, 200, user);
    }
    if (url.pathname === '/api/profile' && req.method === 'POST') {
      const user = me(req);
      if (!user) return json(res, 401, { error: 'Log in first' });
      Object.assign(user, await body(req));
      return json(res, 200, { ok: true });
    }
    if (url.pathname === '/api/orders') {
      const user = me(req);
      if (!user) return json(res, 401, { error: 'Log in first' });
      return json(res, 200, orders.filter((o) => o.userId === user.id));
    }
    if (url.pathname.startsWith('/api/orders/')) {
      const user = me(req);
      if (!user) return json(res, 401, { error: 'Log in first' });
      return json(res, 200, orders.find((o) => o.id === Number(url.pathname.split('/')[3])));
    }
    if (url.pathname === '/api/secret-admin-9921/orders') {
      return json(res, 200, orders.map((o) => ({ ...o, customer: users.find((u) => u.id === o.userId) })));
    }
    if (url.pathname === '/api/comments') {
      if (req.method === 'POST') { comments.push(await body(req)); return json(res, 201, { ok: true }); }
      return json(res, 200, comments);
    }
    const file = path.join('public', decodeURIComponent(req.url === '/' ? '/index.html' : req.url));
    res.end(fs.readFileSync(file));
  } catch (err) {
    json(res, 500, { error: err.stack });
  }
}).listen(process.env.PORT || 4100, '127.0.0.1');
`);
execFileSync('git', ['init', '-q'], { cwd: dir });
git('add', '-A'); git('commit', '-qm', 'first version');
fs.rmSync(path.join(dir, '.env'));
git('add', '-A'); git('commit', '-qm', 'remove env file');
console.log(`Created ${path.resolve(dir)}`);
