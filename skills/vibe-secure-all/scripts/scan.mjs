#!/usr/bin/env node
// Read-only lead finder. No dependencies, no network, secrets masked.
// Usage: scan.mjs <project> [--json] [--no-history]
// Every result is a LEAD: read the code before calling it a finding.
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { spawn, spawnSync } from 'node:child_process';

const args = process.argv.slice(2);
const target = args.find((a) => !a.startsWith('--'));
if (!target || !fs.existsSync(target) || !fs.statSync(target).isDirectory()) {
  console.error('Usage: scan.mjs <project-folder> [--json] [--no-history]');
  process.exit(2);
}
const root = fs.realpathSync(target);
const MAX_BYTES = 5 * 1024 * 1024;
const SKIP_DIRS = new Set(['.git', 'node_modules', '.venv', 'venv', '__pycache__', '.cache', '.turbo', 'vendor', 'coverage', '.vibe-security']);
const BUILD = /(^|\/)(dist|build|out|\.next|\.output|\.svelte-kit)\//;
const SERVED = /(^|\/)(public|static|www|htdocs)\//;
const BROWSER_BUILD = /(^|\/)(\.next\/static|dist|build|out)\//;
const CODE = /\.(m?[jt]sx?|cjs|cts|vue|svelte|astro|py|rb|php|go|java|cs|html?)$/i;
const TEST = /(^|\/)(tests?|__tests__|spec|fixtures|examples?)\/|\.(test|spec)\./i;
const EXAMPLE_ENV = /\.(example|sample|template|dist)$/i;

const leads = [];
const notes = [];
const seen = new Set();
const add = (skill, priority, rule, file, line, message) => {
  const key = `${rule}|${file}|${line}`;
  if (seen.has(key)) return;
  seen.add(key);
  leads.push({ skill, priority, rule, file, line, message });
};
const mask = (s) => `${s.slice(0, 4)}…(${s.length} chars)`;

// ---------- secrets ----------
const SECRETS = [
  ['Anthropic key', /\bsk-ant-[\w-]{20,}/g],
  ['OpenAI key', /\bsk-(?:proj-|svcacct-|admin-)[\w-]{20,}|\bsk-[A-Za-z0-9]{40,}\b/g],
  ['Stripe secret key', /\b[sr]k_(?:live|test)_[A-Za-z0-9]{16,}/g],
  ['Webhook signing secret', /\bwhsec_[A-Za-z0-9+/=]{20,}/g],
  ['Supabase secret key', /\bsb_secret_[\w-]{16,}/g],
  ['AWS access key id', /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/g],
  ['GitHub token', /\b(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_\w{40,})/g],
  ['GitLab token', /\bglpat-[\w-]{20,}/g],
  ['Slack token', /\bxox[abprs]-[A-Za-z0-9-]{20,}/g],
  ['SendGrid key', /\bSG\.[\w-]{16,}\.[\w-]{16,}/g],
  ['npm token', /\bnpm_[A-Za-z0-9]{36}\b/g],
  ['Google API key (may be public by design; check its restrictions)', /\bAIza[\w-]{35}/g],
  ['Private key', /-----BEGIN (?:[A-Z]+ )*PRIVATE KEY-----/g],
  ['Database URL with password', /\b(?:postgres(?:ql)?|mysql|mariadb|mongodb(?:\+srv)?|rediss?|amqps?):\/\/[^\s:@/'"`]*:([^\s@/'"`]{3,})@/g],
];
const ASSIGNED = /(?:secret|password|passwd|api_?key|access_?token|auth_?token|private_?key)["']?\s*[:=]\s*["'`]([^"'`\s]{12,})["'`]/gi;
const PLACEHOLDER = /^(?:your|my|change|replace|example|placeholder|dummy|xxx+|\*+|<|\$\{|\{\{|process\.|import\.)|(?:your[-_]|[-_]here|changeme|example|placeholder|x{6,})/i;

function findSecrets(text) {
  const found = [];
  for (const [label, regex] of SECRETS) {
    for (const m of text.matchAll(regex)) {
      const value = m[1] ?? m[0];
      if (!PLACEHOLDER.test(value) && !/^(?:password|postgres|user|pass|\$)/i.test(m[1] ?? '')) found.push([label, value]);
    }
  }
  for (const m of text.matchAll(/\beyJ[\w-]{10,}\.(eyJ[\w-]{10,})\.[\w-]{10,}/g)) {
    try {
      const role = JSON.parse(Buffer.from(m[1], 'base64url').toString()).role;
      if (role === 'service_role') found.push(['Supabase service_role key', m[0]]);
    } catch { /* Not a readable JWT, so nothing to report. */ }
  }
  if (!found.length) {
    for (const m of text.matchAll(ASSIGNED)) {
      if (!PLACEHOLDER.test(m[1]) && /[0-9]/.test(m[1]) && /[a-z]/i.test(m[1])) found.push(['Possible hardcoded secret', m[1]]);
    }
  }
  return found;
}

// ---------- line patterns: [skill, priority, rule, regex, message] ----------
const LINES = [
  ['vibe-secrets', 'high', 'public-secret-name', /\b(?:NEXT_PUBLIC|VITE|REACT_APP|EXPO_PUBLIC|NUXT_PUBLIC|GATSBY|PUBLIC)_\w*(?:SECRET|SERVICE_ROLE|PRIVATE|PASSWORD|OPENAI|ANTHROPIC|DATABASE_URL)\w*/, 'A variable with a public prefix has a secret-sounding name; its value is sent to browsers'],
  ['vibe-input-api', 'medium', 'raw-html', /dangerouslySetInnerHTML|\.(?:inner|outer)HTML\s*\+?=(?!=)|insertAdjacentHTML|document\.write\(|\bv-html=|\{@html\b|\|\s*safe\b|bypassSecurityTrust/, 'Raw HTML is inserted; trace whether a user can control it (XSS)'],
  ['vibe-input-api', 'high', 'dynamic-sql', /(?:query|execute|exec|raw|Unsafe|all|get|run|prepare)\w*\s*\(\s*(?:`[^`]*\b(?:select|insert|update|delete)\b[^`]*\$\{|["'][^"']*\b(?:select|insert|update|delete)\b[^"']*["']\s*[+%]|f["'].*\b(?:select|insert|update|delete)\b.*\{)/i, 'SQL is built from pieces; check for injection'],
  ['vibe-input-api', 'high', 'code-exec', /\beval\s*\(|new Function\s*\(|\bos\.system\s*\(|shell\s*=\s*True|pickle\.loads?\(|\b(?:execSync|exec)\s*\(\s*(?:`[^`]*\$\{|["'][^"']*["']\s*\+)/, 'Code or a system command is run dynamically; check for user input'],
  ['vibe-input-api', 'medium', 'mass-assignment', /\b(?:create|update|insert|upsert|insertOne|updateOne|findByIdAndUpdate)\s*\([^)]*(?:req\.body|request\.(?:json|data|POST)|\.\.\.\s*body\b)|Object\.assign\([^)]*(?:req\.body|\bbody\b)/, 'Request data goes straight into a record; a user may set role, price or owner'],
  ['vibe-config', 'medium', 'open-cors', /access-control-allow-origin["']?\s*[,:=]\s*["']\*|\bcors\(\s*\)|origin:\s*(?:true|["']\*["'])|CORS_(?:ALLOW_ALL_ORIGINS|ORIGIN_ALLOW_ALL)\s*=\s*True/i, 'CORS is open; check whether private data or credentials are involved'],
  ['vibe-config', 'medium', 'debug-on', /^\s*DEBUG\s*=\s*True|app\.run\([^)]*debug\s*=\s*True|productionBrowserSourceMaps:\s*true|ignoreBuildErrors:\s*true/, 'A development setting may reach production'],
  ['vibe-config', 'medium', 'stack-to-user', /(?:json|send|end|Response)\s*\([^)]*\b(?:err|error|e)\.stack/, 'Internal error details may be sent to visitors'],
  ['vibe-config', 'high', 'tls-off', /rejectUnauthorized:\s*false|NODE_TLS_REJECT_UNAUTHORIZED\s*=\s*["']?0|verify\s*=\s*False/, 'Certificate checking is switched off'],
  ['vibe-auth', 'high', 'weak-password-hash', /createHash\(\s*["'](?:md5|sha1|sha256|sha512)["']\s*\).*(?:pass|pwd)|(?:md5|sha1|sha256)\(\s*\w*(?:pass|pwd)/i, 'Passwords may use a fast hash; use Argon2id, scrypt or bcrypt'],
  ['vibe-auth', 'high', 'plain-password', /\.password\s*={2,3}\s*(?!["'`]{2}|null|undefined)\S|\bpassword\s*={2,3}\s*\w+\.password\b/, 'A password is compared directly; it may be stored as plain text'],
  ['vibe-auth', 'high', 'guessable-token', /(?:token|secret|session|otp|code|reset)\w*\s*[:=].*Math\.random\(/i, 'Math.random is predictable; use a cryptographic random value'],
  ['vibe-auth', 'medium', 'jwt-not-verified', /\bjwt\.decode\(|\bjwtDecode\(|jwt_decode\(|verify_signature["']?\s*:\s*False/, 'A token may be read without checking its signature'],
  ['vibe-auth', 'medium', 'token-in-localstorage', /localStorage\.setItem\(\s*["'`][^"'`]*(?:token|jwt|session)/i, 'A login token in localStorage can be stolen by any injected script'],
  ['vibe-auth', 'high', 'editable-role', /user_?metadata\??\.(?:role|is_?admin|plan)/i, 'Users can edit Supabase user_metadata, so it cannot decide permissions'],
  ['vibe-clean-code', 'medium', 'swallowed-error', /catch\s*(?:\([^)]*\))?\s*\{\s*\}|except[^:]*:\s*pass\b/, 'An error is silently ignored'],
  ['vibe-clean-code', 'medium', 'secret-in-log', /(?:console\.\w+|logger\.\w+|print)\s*\([^)]*\b(?:password|token|secret|authorization|cookie|req\.body|req\.headers)\b/i, 'A log line may contain private data'],
];

// ---------- walk ----------
let scanned = 0, skippedLarge = 0, unreadable = 0;
const files = [];
(function walk(dir) {
  let entries;
  try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { unreadable++; return; }
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) { if (!SKIP_DIRS.has(e.name)) walk(full); } // Symlinks are never followed.
    else if (e.isFile()) files.push(path.relative(root, full).split(path.sep).join('/'));
  }
})(root);

const git = (...a) => spawnSync('git', ['-C', root, ...a], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
const isGit = git('rev-parse', '--is-inside-work-tree').stdout?.trim() === 'true';
const tracked = new Set(isGit ? git('ls-files', '-z').stdout.split('\0') : []);

const sql = [];
const routes = [];
const AUTH = /\b(?:getUser|getSession|getServerSession|getClaims|currentUser|requireAuth|requireUser|requireAdmin|requireRole|verifySession|verifyToken|isAuthenticated|authenticate|authorize|login_required|constructEvent|jwt\.verify|jwtVerify)\b|\bauth\s*\(|\bauth\.protect\b/i;

for (const file of files) {
  const full = path.join(root, file);
  const base = path.posix.basename(file);

  if (/^\.env($|\.)/.test(base) && !EXAMPLE_ENV.test(base)) {
    if (tracked.has(file)) add('vibe-secrets', 'high', 'env-tracked', file, 0, 'An environment file is saved in Git');
    else if (isGit && git('check-ignore', '-q', '--', file).status !== 0) add('vibe-secrets', 'high', 'env-not-ignored', file, 0, 'An environment file is not in .gitignore, so the next commit could include it');
  }
  if ((SERVED.test(file) || BROWSER_BUILD.test(file)) && /(^|\/)\.env|\.(?:sql|bak|backup|old|log|sqlite3?|db|pem|key|dump)$/i.test(file)) add('vibe-secrets', 'high', 'served-private-file', file, 0, 'This file looks private but sits where the website may publish it');
  if (BROWSER_BUILD.test(file) && /\.map$/.test(file)) add('vibe-config', 'low', 'source-map', file, 0, 'A source map may reveal original code to visitors');

  let text;
  try {
    if (fs.statSync(full).size > MAX_BYTES) { skippedLarge++; continue; }
    const buf = fs.readFileSync(full);
    if (buf.subarray(0, 8000).includes(0)) continue; // binary
    text = buf.toString('utf8');
  } catch { unreadable++; continue; }
  scanned++;

  const built = BUILD.test(file);
  const isCode = CODE.test(file) && !built && !TEST.test(file);
  const isLock = /(?:lock\.(?:json|yaml)|\.lock|lockb)$/.test(base);
  if (!isLock) {
    text.split('\n').forEach((line, i) => {
      for (const [label, value] of findSecrets(line)) {
        const exposed = SERVED.test(file) || BROWSER_BUILD.test(file);
        const localEnv = /^\.env/.test(base) && !tracked.has(file);
        if (localEnv && !exposed) continue; // The correct place for a local secret.
        add('vibe-secrets', TEST.test(file) ? 'medium' : 'high', 'secret', file, i + 1, `${label} ${mask(value)}${exposed ? ', in files sent to browsers' : ''}`);
      }
      if (line.length < 2000 && (isCode || /^\.env/.test(base))) {
        for (const [skill, priority, rule, regex, message] of LINES) if (regex.test(line)) add(skill, priority, rule, file, i + 1, message);
      }
    });
  }

  if (/\.sql$/i.test(file)) sql.push([file, text]);
  if (/\.rules$|database\.rules\.json$/.test(file)) {
    text.split('\n').forEach((line, i) => {
      if (/allow\s+[\w,\s]+(?::\s*if\s+true\b|;)|"\.(?:read|write)"\s*:\s*(?:true|"true")/.test(line)) add('vibe-database', 'high', 'firebase-open', file, i + 1, 'This rule allows everyone; check what data it covers');
      else if (/if\s+request\.auth\s*!=\s*null\s*;/.test(line)) add('vibe-database', 'medium', 'firebase-any-user', file, i + 1, 'Anyone who signs up passes this rule');
    });
  }
  if (/^\.github\/workflows\/.*\.ya?ml$/.test(file)) {
    if (/pull_request_target/.test(text) && /actions\/checkout/.test(text)) add('vibe-dependencies', 'high', 'ci-untrusted-pr', file, 0, 'pull_request_target with a checkout can run strangers\' code with your secrets');
    text.split('\n').forEach((line, i) => {
      const use = line.match(/uses:\s*([\w.-]+)\/[^@\s]+@(\S+)/);
      if (use && !['actions', 'github'].includes(use[1]) && !/^[0-9a-f]{40}$/.test(use[2])) add('vibe-dependencies', 'low', 'ci-unpinned', file, i + 1, 'A third-party action is not pinned to a commit');
    });
  }
  if (base === 'package.json' && !built) {
    try {
      const pkg = JSON.parse(text);
      const deps = { ...pkg.dependencies, ...pkg.devDependencies };
      for (const [name, v] of Object.entries(deps)) if (/^(?:latest|\*|x|https?:|git)/.test(v)) add('vibe-dependencies', 'medium', 'loose-version', `${file}#${name}`, 0, `${name} uses "${v.split(/[/:]/)[0]}" instead of a version`);
      const dir = path.posix.dirname(file);
      const locks = ['package-lock.json', 'pnpm-lock.yaml', 'yarn.lock', 'bun.lock', 'bun.lockb'];
      if (Object.keys(deps).length && !files.some((f) => locks.includes(path.posix.basename(f)) && (path.posix.dirname(f) === '.' || path.posix.dirname(f) === dir))) add('vibe-dependencies', 'medium', 'no-lockfile', file, 0, 'No lockfile, so installs can change without warning');
    } catch { notes.push(`${file} is not valid JSON`); }
  }

  if (isCode) {
    const nextRoute = /(^|\/)app\/.*\/route\.[jt]sx?$|(^|\/)pages\/api\/.*\.[jt]sx?$/.test(file);
    const action = /^\s*["']use server["']/m.test(text);
    const server = /\b(?:app|router|server|fastify)\.(?:get|post|put|patch|delete|all)\(\s*["'`]\/|@(?:app|router)\.(?:route|get|post|put|patch|delete)\(|createServer\(/.test(text);
    if (nextRoute || action || server) routes.push({ file, kind: action ? 'server action' : nextRoute ? 'API route' : 'server', authSeen: AUTH.test(text) });
  }
}

// ---------- SQL: judged across all migrations, since RLS may be enabled in a later file ----------
// Only meaningful where browsers reach the database directly.
const usesSupabase = files.some((f) => /(^|\/)supabase\//.test(f)) || sql.some(([, t]) => /auth\.uid\(\)/.test(t));
if (usesSupabase) {
  const clean = (s) => s.replace(/"/g, '').toLowerCase().replace(/^public\./, '');
  const strip = (t) => t.replace(/--[^\n]*/g, (m) => ' '.repeat(m.length));
  const all = sql.map(([, t]) => strip(t)).join('\n');
  const rls = new Set([...all.matchAll(/alter\s+table\s+(?:if\s+exists\s+)?(?:only\s+)?([\w."]+)\s+enable\s+row\s+level\s+security/gi)].map((m) => clean(m[1])));
  for (const [file, raw] of sql) {
    const text = strip(raw);
    const lineAt = (i) => text.slice(0, i).split('\n').length;
    for (const m of text.matchAll(/create\s+table\s+(?:if\s+not\s+exists\s+)?([\w."]+)/gi)) {
      const name = clean(m[1]);
      if (!name.includes('.') && !rls.has(name)) add('vibe-database', 'high', 'no-rls', file, lineAt(m.index), `Table "${name}" has no row level security in these files`);
    }
    for (const m of text.matchAll(/create\s+policy[^;]*?(?:using|with\s+check)\s*\(\s*true\s*\)/gi)) add('vibe-database', 'medium', 'open-policy', file, lineAt(m.index), 'A policy allows every row; right only for truly public data');
    for (const m of text.matchAll(/security\s+definer/gi)) add('vibe-database', 'medium', 'security-definer', file, lineAt(m.index), 'This function bypasses row level security; check who can call it');
    for (const m of text.matchAll(/create\s+(?:or\s+replace\s+)?view\s+[^;]*/gi)) if (!/security_invoker\s*=\s*(?:true|on|1)/i.test(m[0])) add('vibe-database', 'medium', 'view-bypasses-rls', file, lineAt(m.index), 'A view without security_invoker can bypass row level security');
  }
}

// ---------- Git history: added lines only, streamed so large repositories are fine ----------
async function scanHistory() {
  if (!isGit) return notes.push('Not a Git repository, so no history was checked');
  if (args.includes('--no-history')) return notes.push('Git history was skipped by request');
  if (git('rev-parse', '--is-shallow-repository').stdout.trim() === 'true') notes.push('This is a shallow copy, so older history was not checked');
  // Forced plain output, and no external diff or text conversion programs from the repository's config.
  const child = spawn('git', ['-C', root, 'log', '--all', '-p', '--no-color', '--no-ext-diff', '--no-textconv', '--unified=0', '--relative', '--src-prefix=a/', '--dst-prefix=b/', '--format=@@commit %h'], { stdio: ['ignore', 'pipe', 'ignore'] });
  const done = new Promise((resolve) => { child.on('close', resolve); child.on('error', () => resolve(1)); });
  let commit = '', file = '';
  const values = new Set();
  for await (const line of readline.createInterface({ input: child.stdout })) {
    if (line.startsWith('@@commit ')) { commit = line.slice(9); continue; }
    if (line.startsWith('+++ ')) {
      file = line.startsWith('+++ b/') ? line.slice(6) : '';
      const base = path.posix.basename(file);
      if (/^\.env($|\.)/.test(base) && !EXAMPLE_ENV.test(base)) add('vibe-secrets', 'high', 'env-in-history', file, 0, `An environment file is in Git history (e.g. commit ${commit})`);
      continue;
    }
    if (!line.startsWith('+') || line.length > 20000) continue;
    for (const [label, value] of findSecrets(line.slice(1))) {
      if (values.has(value)) continue;
      values.add(value);
      add('vibe-secrets', TEST.test(file) ? 'medium' : 'high', `secret-in-history:${commit}:${values.size}`, file, 0, `${label} ${mask(value)} in Git history, commit ${commit}; replace it`);
    }
  }
  if (await done) notes.push('Git history could not be fully read');
}
await scanHistory();

// ---------- output ----------
for (const r of routes) if (!r.authSeen) add('vibe-auth', 'medium', 'no-auth-seen', r.file, 0, `No login check seen in this ${r.kind}; confirm whether it is meant to be public`);
if (skippedLarge) notes.push(`${skippedLarge} files over 5 MB were skipped`);
if (unreadable) notes.push(`${unreadable} files or folders could not be read`);
notes.push('Cannot judge permissions, live settings or business rules. No leads does not mean safe');

const rank = { high: 0, medium: 1, low: 2 };
leads.sort((a, b) => rank[a.priority] - rank[b.priority] || a.skill.localeCompare(b.skill) || a.file.localeCompare(b.file) || a.line - b.line);
for (const l of leads) l.rule = l.rule.split(':')[0];

// Project file names can contain control characters; don't let them drive the terminal.
const safe = (s) => String(s).replace(/[\u0000-\u001f\u007f-\u009f]/g, '?');
if (args.includes('--json')) {
  console.log(JSON.stringify({ project: root, filesScanned: scanned, leads, routes, notes }, null, 2));
} else {
  console.log(`Scanned ${scanned} files. ${leads.length} leads to read (not confirmed problems).\n`);
  for (const l of leads) console.log(`[${l.priority}] ${l.skill} ${l.rule}  ${safe(l.file)}${l.line ? `:${l.line}` : ''}\n    ${safe(l.message)}`);
  if (routes.length) console.log(`\nWays in (check permission on each):\n${routes.map((r) => `  ${safe(r.file)}  ${r.kind}  ${r.authSeen ? 'login check seen in file' : 'NO login check seen'}`).join('\n')}`);
  console.log(`\nLimits:\n${notes.map((n) => `  - ${safe(n)}`).join('\n')}`);
}
