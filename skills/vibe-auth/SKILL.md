---
name: vibe-auth
description: Checks and fixes login, sessions, admin access, roles and permissions, and whether one user can open another user's data. Covers password hashing, reset links, OAuth, JWTs, cookies and MFA. Use when adding or reviewing login, signup, admin pages, roles, protected routes, user accounts or teams, or when someone asks to hide admin routes or restrict who can see something.
---

# Vibe Auth

Follow [the shared audit rules](../vibe-secure-all/references/audit-rules.md) for evidence, severity, approvals and re-testing. Optional starting point: `node ../vibe-secure-all/scripts/scan.mjs <project>` (path relative to this skill) lists leads to read, not findings.

Two separate questions, both answered on the server for every request: **who are you?** (authentication) and **may you do this to this record?** (authorization). Most serious holes in vibe-coded apps are a missing second question.

## Build the access map first

List each page, API, server action, RPC, file download and realtime channel against each kind of user, and what should happen. If the intended rule isn't clear, ask the user in plain words: "Should staff be able to see salaries?" Then compare the map with the code, and routes with their peers.

## Access checks

- **Other people's records:** take the user id from the session, never from the request. Scope the query: `where id = ? and owner_id = session.userId`. Check read, change, delete, list, export, nested records and files. Random ids are not permission.
- **Admin:** obscure URLs and hidden menus protect nothing. Every admin page and action checks the role on the server. Deny by default.
- **Roles come from trusted storage.** Users must not be able to set their own role through signup, profile update, or provider metadata they can edit (in Supabase, `user_metadata`).
- **Middleware isn't enough.** Path matchers miss routes and server actions are callable directly. Check again next to the data.
- **Teams:** check membership on every request. A removed member loses access promptly. Invitations are single-use, expire, and are bound to the invited address and role.
- **The last-admin, downgrade and deleted-user cases** work sensibly.

## Login checks

- Prefer the framework's or a reputable provider's login to custom code.
- **Passwords:** Argon2id (at least 19 MiB memory, 2 iterations, parallelism 1), or scrypt, or bcrypt with cost 10+ and attention to its 72-byte limit. Never plain text, encryption, MD5 or bare SHA. Upgrade old hashes at next login. Allow long passwords and paste; block known-breached ones; don't force periodic changes.
- **Sessions:** new session id after login; end on the server at logout, password change and account removal; sensible expiry. Cookies `HttpOnly`, `Secure`, `SameSite=Lax` or stricter. Avoid long-lived tokens in `localStorage`, where any injected script can read them.
- **JWT:** verify signature, allowed algorithm, issuer, audience and expiry. Decoding is not verifying.
- **Reset and magic links:** long random value, stored hashed, short life, one use, built from a configured site URL and not the request's `Host`.
- **Guessing:** limits per account and per IP, with the same message and similar timing whether or not the account exists. Avoid permanent lockouts an attacker can trigger.
- **OAuth:** exact redirect URLs, `state`, PKCE, and `nonce` for OpenID Connect. Link accounts only on a verified email.
- **MFA** for admins, and fresh login before changing email, password or payout details.

## Prove it

With local test accounts, try each sensitive action as a visitor, user A on user B's record, a normal user on admin actions, and a logged-out old session. Expect 401, 403 or 404 and no data in the body. Then check that the rightful user still succeeds. Add these as tests: they are the most valuable ones in the app.
