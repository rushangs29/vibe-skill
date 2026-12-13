---
name: vibe-database
description: Secures databases and file storage, including Supabase row level security, Firebase rules, Postgres, MySQL, MongoDB, storage buckets, permissions, backups and safe migrations. Use when creating or changing tables, policies, rules, buckets, database functions or connections, or when someone asks who can see their data or whether their Supabase or Firebase project is safe.
---

# Vibe Database

Follow [the shared audit rules](../vibe-secure-all/references/audit-rules.md) for evidence, severity, approvals and re-testing. Optional starting point: `node ../vibe-secure-all/scripts/scan.mjs <project>` (path relative to this skill) lists leads to read, not findings.

If the browser talks straight to the database, as with Supabase and Firebase, the rules **are** the backend. Anyone can skip the app and query directly with the public key.

Migrations in the code may not match the live database. If you can't inspect the live one, put it under "Couldn't check" and give the user exact steps. Platforms change quickly, so confirm current behaviour in the official docs before writing policy.

## Supabase

- RLS enabled on every table in an exposed schema. RLS with no policy denies access; no RLS plus a grant exposes the table.
- Policies name the role **and** the owner. `TO authenticated` alone lets every signed-up user in; `USING (true)` is right only for truly public rows.
  ```sql
  create policy "own rows: update" on notes for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
  ```
  Without `WITH CHECK` matching the intent, inserts or updates may assign rows to others. Several permissive policies combine with OR, so one loose policy undoes the strict ones.
- RLS limits rows, not columns. If users can update their own profile row, they can update its `role` or `credits` column unless grants, a trigger or a separate table stop them.
- Views can bypass RLS: use `security_invoker = true` (Postgres 15+). `SECURITY DEFINER` functions bypass it too: keep them out of exposed schemas, set `search_path`, check the caller inside, and revoke default `EXECUTE`.
- Never authorize from `user_metadata`. Keep the secret/`service_role` key on the server, where code using it must do its own permission checks.
- Check storage policies, realtime channels, RPC and edge functions. Run the Security Advisor.

## Firebase

- No `if true`, and no leftover test-mode rules. `request.auth != null` means "anyone who signs up".
- Check ownership on read, create, update and delete, and validate allowed fields and types. Rules are not filters, and a parent rule does not cover Firestore subcollections unless written to.
- Review Firestore, Realtime Database and Storage rules separately. The Admin SDK bypasses rules. App Check helps against abuse but is not permission. Test with the emulator.

## Any database

- Not reachable from the internet unless necessary; TLS on; no default passwords. MongoDB, Redis and admin panels deserve a specific look.
- The app's account is not the owner or superuser. Use a separate account for migrations, and separate development and production databases. Coding agents shouldn't hold production write access.
- Parameterized queries only. Sort columns and table names can't be parameters, so choose them from an allowlist.
- For shared apps, put the tenant id in every query, unique key, cache key and background job.
- Encrypt especially sensitive fields with managed keys. Collect less; delete on schedule.

## Files and backups

- Buckets private by default, with short-lived signed links issued after a permission check. No public listing. Paths bound to the owner.
- Automatic backups, stored where the app and its agents can't delete them. **An untested backup is a hope:** restore into a separate database to prove it.

## Fix and prove

Write a reviewable migration, show it in plain language, and ask before applying. Test on a local or staging copy with two users: A cannot read, change, insert as, or delete B's rows; a visitor gets nothing private; normal use still works. Note that a blocked query may return an empty result rather than an error, so check the data and not only the status.
