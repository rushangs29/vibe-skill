import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const here = path.dirname(fileURLToPath(import.meta.url));
const skills = path.join(here, '../skills');
const scripts = path.join(skills, 'vibe-secure-all/scripts');
const run = (file, args, env = {}) => spawnSync(process.execPath, [file, ...args], { encoding: 'utf8', env: { ...process.env, ...env } });
const temp = (t) => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'vibe-')); t.after(() => fs.rmSync(d, { recursive: true, force: true })); return d; };
const put = (root, files) => { for (const [f, text] of Object.entries(files)) { const p = path.join(root, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, text); } };
const scan = (dir, ...flags) => { const r = run(path.join(scripts, 'scan.mjs'), [dir, '--json', ...flags]); assert.equal(r.status, 0, r.stderr); return { ...JSON.parse(r.stdout), raw: r.stdout }; };
const rules = (r, file) => r.leads.filter((l) => !file || l.file === file).map((l) => l.rule);

test('finds the pattern-based problems in the vulnerable app and masks secrets', (t) => {
  const dir = path.join(temp(t), 'app');
  assert.equal(run(path.join(here, 'make-vulnerable-app.mjs'), [dir]).status, 0);
  const r = scan(dir);
  for (const rule of ['env-in-history', 'secret-in-history', 'secret', 'raw-html', 'no-rls', 'plain-password', 'guessable-token', 'mass-assignment', 'open-cors', 'stack-to-user']) assert.ok(rules(r).includes(rule), `missing ${rule}`);
  assert.ok(!r.raw.includes('NOTREAL'));
  assert.deepEqual(r.leads.filter((l) => l.rule === 'no-rls').map((l) => l.message.match(/"(.+?)"/)[1]), ['newsletter']);
});

test('lists Next.js ways in and flags only those without a login check', (t) => {
  const dir = temp(t);
  put(dir, {
    'app/api/open/route.ts': 'export async function GET() { return Response.json(await db.all()) }',
    'app/api/safe/route.ts': 'export async function GET() { const s = await auth(); if (!s) return new Response(null, { status: 401 }) }',
    'app/actions.ts': "'use server'\nexport async function remove(id) { await db.remove(id) }",
  });
  const r = scan(dir);
  assert.equal(r.routes.length, 3);
  assert.deepEqual(r.leads.filter((l) => l.rule === 'no-auth-seen').map((l) => l.file).sort(), ['app/actions.ts', 'app/api/open/route.ts']);
});

test('stays quiet on safe code', (t) => {
  const dir = temp(t);
  put(dir, {
    '.env.example': 'OPENAI_API_KEY=your-key-here\nDATABASE_URL=postgres://user:password@localhost/db\n',
    'src/a.ts': "const key = process.env.OPENAI_API_KEY;\nawait db.query('select * from t where id = $1', [id]);\nif (el.innerHTML === '') go();\n",
    'supabase/migrations/1.sql': 'create table public.notes (id int);\ncreate view v with (security_invoker = true) as select 1;\n',
    'supabase/migrations/2.sql': 'alter table notes enable row level security;\n',
  });
  assert.deepEqual(scan(dir).leads, []);
});

test('checks Firebase, CI, packages, public prefixes and served files', (t) => {
  const dir = temp(t);
  put(dir, {
    'firestore.rules': 'allow read, write: if true;\n',
    '.github/workflows/ci.yml': 'on: pull_request_target\nsteps:\n  - uses: actions/checkout@v4\n  - uses: someone/thing@v1\n',
    'package.json': '{"dependencies":{"left":"latest"}}',
    'src/x.ts': 'fetch(u, { k: process.env.NEXT_PUBLIC_OPENAI_KEY })\n',
    'public/dump.sql': 'select 1;',
  });
  for (const rule of ['firebase-open', 'ci-untrusted-pr', 'ci-unpinned', 'loose-version', 'no-lockfile', 'public-secret-name', 'served-private-file']) assert.ok(rules(scan(dir)).includes(rule), `missing ${rule}`);
});

test('a local ignored .env is fine, an unignored one is not', (t) => {
  const dir = temp(t);
  spawnSync('git', ['init', '-q'], { cwd: dir });
  put(dir, { '.env': 'A=1\n' });
  assert.deepEqual(rules(scan(dir)), ['env-not-ignored']);
  put(dir, { '.gitignore': '.env\n' });
  assert.deepEqual(rules(scan(dir)), []);
});

test('backup restores edits and deletions, keeps newer files, and can undo the undo', (t) => {
  const base = temp(t); const dir = path.join(base, 'p'); const env = { VIBE_BACKUP_DIR: path.join(base, 'b') };
  const backup = (...a) => { const r = run(path.join(scripts, 'backup.mjs'), a, env); assert.equal(r.status, 0, r.stderr); return r.stdout; };
  put(dir, { 'a.txt': 'old', 'd/b.txt': 'keep', 'node_modules/x': 'skip' });
  const name = backup('create', dir).match(/Restore point: (\S+)/)[1];
  put(dir, { 'a.txt': 'new', 'c.txt': 'later' });
  fs.rmSync(path.join(dir, 'd/b.txt'));
  const out = backup('restore', dir, name);
  const read = (f) => fs.readFileSync(path.join(dir, f), 'utf8');
  assert.deepEqual([read('a.txt'), read('d/b.txt'), read('c.txt')], ['old', 'keep', 'later']);
  assert.match(out, /c\.txt/);
  backup('restore', dir, out.match(/before this restore: (\S+)/)[1]);
  assert.equal(read('a.txt'), 'new');
  assert.equal(run(path.join(scripts, 'backup.mjs'), ['restore', dir, '../../x'], env).status, 1);
  assert.equal(run(path.join(scripts, 'backup.mjs'), ['create', dir], { VIBE_BACKUP_DIR: path.join(dir, 'in') }).status, 1);
});

test('every skill has valid frontmatter and working relative links', () => {
  for (const name of fs.readdirSync(skills)) {
    const text = fs.readFileSync(path.join(skills, name, 'SKILL.md'), 'utf8');
    assert.equal(text.match(/^---\nname: (.+)\ndescription: .+\n---\n/)?.[1], name);
    assert.ok(text.match(/description: (.+)/)[1].length <= 1024, `${name} description too long`);
    const docs = fs.readdirSync(path.join(skills, name), { recursive: true }).filter((f) => f.endsWith('.md'));
    for (const doc of docs) {
      const full = path.join(skills, name, doc);
      for (const m of fs.readFileSync(full, 'utf8').matchAll(/\]\((?!https?:|#)([^)#]+)/g)) assert.ok(fs.existsSync(path.resolve(path.dirname(full), m[1])), `${name}/${doc} -> ${m[1]}`);
    }
  }
});
