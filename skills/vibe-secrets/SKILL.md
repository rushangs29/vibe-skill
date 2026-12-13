---
name: vibe-secrets
description: Finds and fixes leaked API keys, passwords, tokens and environment files in source, Git history, browser bundles and public folders, and guides key replacement. Use when someone mentions API keys, .env files, leaked or exposed secrets, pushing a key to GitHub, NEXT_PUBLIC_ or VITE_ variables, or is about to publish a repository.
---

# Vibe Secrets

Follow [the shared audit rules](../vibe-secure-all/references/audit-rules.md) for evidence, severity, approvals and re-testing. Optional starting point: `node ../vibe-secure-all/scripts/scan.mjs <project>` (path relative to this skill) lists leads to read, not findings.

A secret that has been public is burned. Deleting it from the code doesn't help, because copies remain in Git history, caches and bots' logs. **Replace it, then clean up.**

## Check

1. **Working files:** source, config, tests, notebooks, scripts, Docker files, CI files, comments, docs.
2. **Environment files:** `.env*` ignored and untracked (`git ls-files | grep -i env`). Keep `.env.example` with names and harmless placeholders only.
3. **Git history:** all branches and tags, including deleted files. The bundled scanner covers common key formats; `gitleaks` covers more if installed.
4. **What the browser receives:** build output and source maps. Any value in browser code is public, whatever the variable is called. Prefixes such as `NEXT_PUBLIC_`, `VITE_`, `REACT_APP_`, `PUBLIC_` and `EXPO_PUBLIC_` publish the value at build time.
5. **What the site serves:** `.git`, `.env`, backups, database dumps, logs, `.map` files in `public/`, `static/` or the deployed root.
6. **Less obvious places:** Docker layers and build arguments, CI logs, error trackers, server-rendered props, and shared AI chats.

## Public or secret?

Don't alarm people about keys designed to be public.

| Meant for the browser | Server only |
|---|---|
| Supabase publishable/anon key, **if RLS is right** | Supabase secret/`service_role` key |
| Firebase web config, with rules and key restrictions | Firebase/Google service-account JSON |
| Stripe `pk_...` | Stripe `sk_...`, `rk_...`, webhook secret |
| Maps key restricted by website and API | AI provider keys, database URLs, JWT signing secrets |

## Fix

1. Move the value to server environment variables and the host's secret settings. If the browser needs the service, add a server endpoint that checks the user, limits usage and allows only the needed action. An open proxy just moves the leak.
2. Guide the user through replacement: create new, update app and hosting, check, revoke old. Give the new key the least access and a spending limit. Check the provider's usage log for abuse since the leak.
3. Know what replacement breaks: changing a JWT or session secret logs everyone out, and changing an encryption key can make stored data unreadable without re-encryption.
4. Ignore and untrack environment files with `git rm --cached`, which keeps the local copy.
5. Rewriting history is optional once the key is dead. It disrupts collaborators and doesn't reach forks or caches. Ask first.
6. Offer a pre-commit secret scan and the Git host's push protection.

## Done when

The new key works, the old one is rejected, a fresh build contains no server secret, and the history finding is marked "replaced". If the user hasn't replaced it yet, the item is still open.
