#!/usr/bin/env node
// Restore points for a project's code. Usage:
//   backup.mjs create <project> | list <project> | restore <project> <backup-name>
// Backups live in ~/.vibe-backups (override with VIBE_BACKUP_DIR), readable only by you.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';

// Rebuildable folders, plus .git: restoring must never rewind Git history.
const SKIP = new Set(['.git', 'node_modules', '.next', '.nuxt', '.svelte-kit', '.turbo', '.cache', '.venv', 'venv', '__pycache__']);
const root = process.env.VIBE_BACKUP_DIR || path.join(os.homedir(), '.vibe-backups');

// Resolve symlinks even when the last part of the path does not exist yet.
const real = (p) => (fs.existsSync(p) ? fs.realpathSync(p) : path.join(real(path.dirname(p)), path.basename(p)));

const inside = (parent, child) => {
  const rel = path.relative(parent, child);
  return rel === '' || (!rel.startsWith('..' + path.sep) && rel !== '..' && !path.isAbsolute(rel));
};

function walk(dir, base = dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, base, out);
    else if (entry.isFile() || entry.isSymbolicLink()) out.push(path.relative(base, full));
  }
  return out;
}

function copy(from, to) {
  fs.mkdirSync(path.dirname(to), { recursive: true });
  if (fs.lstatSync(from).isSymbolicLink()) {
    fs.rmSync(to, { force: true });
    fs.symlinkSync(fs.readlinkSync(from), to);
    return;
  }
  // Replace a symlink rather than writing through it to a file outside the project.
  if (fs.lstatSync(to, { throwIfNoEntry: false })?.isSymbolicLink()) fs.rmSync(to);
  fs.copyFileSync(from, to);
  fs.chmodSync(to, fs.statSync(from).mode);
}

function storeFor(project) {
  const id = crypto.createHash('sha256').update(project).digest('hex').slice(0, 8);
  return path.join(root, `${path.basename(project)}-${id}`);
}

function create(project, store) {
  if (inside(project, real(path.resolve(root)))) throw new Error('The backup folder must be outside the project.');
  const files = walk(project);
  fs.mkdirSync(store, { recursive: true, mode: 0o700 });
  const name = `${new Date().toISOString().replace(/[:.]/g, '-')}-${crypto.randomBytes(2).toString('hex')}`;
  const partial = path.join(store, `.partial-${name}`);
  fs.mkdirSync(partial, { mode: 0o700 });
  for (const file of files) copy(path.join(project, file), path.join(partial, file));
  fs.renameSync(partial, path.join(store, name)); // Only complete backups get a visible name.
  return { name, count: files.length };
}

function list(store) {
  return fs.existsSync(store) ? fs.readdirSync(store).filter((n) => !n.startsWith('.')).sort() : [];
}

function main([command, target, name]) {
  if (!['create', 'list', 'restore'].includes(command) || !target) {
    throw new Error('Usage: backup.mjs create|list <project>  or  backup.mjs restore <project> <backup-name>');
  }
  const project = fs.realpathSync(target);
  if (!fs.statSync(project).isDirectory()) throw new Error('The project must be a folder.');
  const store = storeFor(project);

  if (command === 'create') {
    const made = create(project, store);
    console.log(`Restore point: ${made.name}\nFiles: ${made.count}\nLocation: ${path.join(store, made.name)}`);
    console.log('Not included: hosted databases, Git history, installed packages.');
  } else if (command === 'list') {
    console.log(list(store).join('\n') || 'No restore points yet.');
  } else {
    if (!list(store).includes(name)) throw new Error('No restore point with that name. Run "list" to see them.');
    const source = path.join(store, name);
    const safety = create(project, store);
    const saved = walk(source);
    for (const file of saved) copy(path.join(source, file), path.join(project, file));
    const known = new Set(saved);
    const extra = walk(project).filter((file) => !known.has(file));
    console.log(`Restored ${saved.length} files from ${name}.\nState before this restore: ${safety.name}`);
    if (extra.length) console.log(`Created since that restore point and left in place:\n${extra.map((f) => `  ${f}`).join('\n')}`);
  }
}

try {
  main(process.argv.slice(2));
} catch (error) {
  console.error(`Backup problem: ${error.message}`);
  process.exitCode = 1;
}
