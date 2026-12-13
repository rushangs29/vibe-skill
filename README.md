# Vibe Skill

Skills that help people who build with AI ship websites and apps that are safe, fast and easy to maintain.

## Don't code? Two commands are enough

| When | Say | Or type |
|---|---|---|
| You have an idea | **"I want to build..."** | `/vibe-skill:vibe-start` |
| You have a website or app | **"Make my website safe"** | `/vibe-skill:vibe-secure-all` |

**Start** asks a few questions, then writes only the documents your project needs. **Secure all** saves a restore point, checks everything, fixes what it safely can, asks before anything risky, and gives a plain-language launch verdict. Follow up with "explain number 2", "check again" or "undo that".

## All skills

**Before coding**

| Skill | Creates |
|---|---|
| `vibe-start` | Runs the four below, sized to the project. A small site gets one page: `docs/brief.md` |
| `vibe-requirements` | `docs/01-requirements.md`: who it's for, must-haves, what's left out (PRD) |
| `vibe-architecture` | `docs/02-architecture.md`: diagram, technology choices and reasons, cost, risks |
| `vibe-tech-design` | `docs/03-technical-design.md`: data, permissions, screens, APIs, errors, tests |
| `vibe-build-plan` | `docs/04-build-plan.md`: small steps in order, owner's to-do, launch checklist |

**While coding**

| Skill | Looks after |
|---|---|
| `vibe-clean-code` | Data patterns, coding standards, logs, errors, speed, tests |

**Before launch**

| Skill | Looks after |
|---|---|
| `vibe-secure-all` | Runs `vibe-clean-code` and everything below |
| `vibe-secrets` | API keys, `.env`, Git history, exposed files |
| `vibe-auth` | Login, admin, roles, who can open what |
| `vibe-database` | Supabase, Firebase, SQL, file storage, backups |
| `vibe-input-api` | Forms, APIs, XSS, injection, rate limits, uploads, payments |
| `vibe-config` | CORS, headers, debug mode, hosting, monitoring |
| `vibe-dependencies` | Packages, updates, unused files, CI |
| `vibe-ai-safety` | Chatbots, agents, prompt injection, AI bills |
| `vibe-web-quality` | Accessibility, mobile, speed, SEO, privacy |

To apply the coding standards in every future session, ask: **"set up the vibe coding rules in this project"**. That adds a short rules block to the project's `CLAUDE.md`.

## Install

```
/plugin marketplace add rushangs29/vibe-skill
/plugin install vibe-skill@vibe-skill
```

To try a downloaded copy without installing: `claude --plugin-dir /path/to/vibe-skill`. The helper scripts need Node.js 20 or later and have no other dependencies. Keep the skill folders together, because they link to each other.

## Limits

- It reports what it checked. It can't prove that an app is secure, and two runs may find different things.
- The bundled scanner finds leads by pattern. It doesn't understand permissions; Claude reads the code for that.
- The restore point covers code, not hosted databases. It also copies local `.env` files, so backups in `~/.vibe-backups` are private; delete old ones when no longer needed.
- Use it only on projects you own or have permission to test.

## Develop

```
node --test tests/*.test.mjs
node tests/make-vulnerable-app.mjs /tmp/vulnerable-shop   # deliberately broken, never deploy
```

## Sources

The text and scripts are original. Ideas and facts were drawn from:
[Cloudflare security-audit-skill](https://github.com/cloudflare/security-audit-skill) (evidence before severity, second check, peer and variant comparison),
[OWASP Top 10:2025](https://owasp.org/Top10/2025/0x00_2025-Introduction/),
[OWASP Cheat Sheets](https://github.com/OWASP/CheatSheetSeries),
[Supabase agent skills](https://github.com/supabase/agent-skills),
[Vercel agent skills](https://github.com/vercel-labs/agent-skills),
[web-quality-skills](https://github.com/addyosmani/web-quality-skills),
[GitHub Spec Kit](https://github.com/github/spec-kit) (requirements before plan before tasks),
[arc42](https://arc42.org/overview), the [C4 model](https://c4model.com) and [MADR](https://github.com/adr/madr) (architecture and decision records), and the
[vibe-coding security checklist](https://github.com/boxed-dev/vibe-coding-security).

## License

[MIT](LICENSE)
