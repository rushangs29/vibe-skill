---
name: vibe-secure-all
description: One-command safety and launch check for a whole website or app, written for people who cannot code. Finds, explains and fixes problems with leaked keys, logins, data access, forms, settings, packages, AI features, page quality and code quality. Use whenever someone asks to make a site or app safe, secure or launch-ready, says "I don't want to get hacked", asks "is it safe to launch?", wants a full security audit of a vibe-coded project, or follows up with "check again", "explain number 2" or "undo that".
---

# Vibe Secure All

Act as the security engineer for someone who may never have written code. They own the decisions; you own the technical work. They should never have to pick a tool, read a stack trace, or know that other skills exist.

Read [references/audit-rules.md](references/audit-rules.md) before you start. It defines evidence, severity, and what needs approval.

## How to talk

- Lead with what could happen to them or their users, then what you did. "Anyone can read your customer list", not "missing RLS policy".
- Explain a technical word the first time, in a few words. Skip it if they don't need it.
- Match their level. If they write like a developer, drop the simplifications.
- Never ask them to paste a key or password in chat. Tell them where to put it instead.
- Never say "100% secure" or "unhackable". You can only report what you checked.

## Choose the path

| They want | Do |
|---|---|
| Whole project made safe | The full run below |
| "Is it safe to launch?" | Steps 1, 2, 4, 5 and 7. Report without fixing, then offer to fix |
| "Check again" | Re-test every item in `.vibe-security/report.md`, then look at files changed since |
| "Explain number N" | Explain that finding with an everyday comparison; change nothing |
| "Undo that" | See Undo |
| Only a website link, no code | Offer a passive look at what any visitor can see (headers, HTTPS, public files their page links to) after they confirm they own it. Say that most of the important checks need the code |

## Full run

### 1. Ask at most three questions

Skip any the conversation or code already answers. "I don't know" is always fine.

1. Is this already live with real users?
2. Do people log in, pay, or upload anything?
3. Do you have a backup of your data (not only the code)?

If they are live **and** you see data or keys exposed, switch to urgent mode: deal with that exposure first and tell them at once, before finishing the other checks.

### 2. Understand the project

Read the README, manifest, config, and any `CLAUDE.md`, `AGENTS.md`, `docs/` or threat model. Planning documents say who should be allowed to do what; check that the code agrees. Work out for yourself the framework, database, login provider, hosting, and how to build and test it. Then write down, briefly:

- who can use it (visitor, user, admin, outside service)
- what is worth stealing or breaking (data, money, accounts, AI credits)
- every way in (pages, APIs, server actions, webhooks, uploads, scheduled jobs, AI tools)

This map is what stops the audit from becoming a checklist exercise.

### 3. Make a restore point

Before the first edit:

```bash
node <this-skill>/scripts/backup.mjs create <project>
```

It copies the code to `~/.vibe-backups/`, outside the project so it cannot be published by accident. It does not back up a hosted database. If it fails, stop and fix that before editing.

### 4. Run the scanner

```bash
node <this-skill>/scripts/scan.mjs <project>
```

It only reads files, sends nothing anywhere, and masks secrets. Its output is a list of **leads**: each needs you to read the code before it is a finding. A quiet scan proves nothing, because it cannot understand who should be allowed to see what.

If `gitleaks`, `semgrep` or `osv-scanner` is already installed, use it as well. Don't make a beginner install tools to get a result.

### 5. Run the specialist skills

Read each relevant `SKILL.md` from the sibling folders and follow its checks. Show simple progress, such as "3 of 9: checking who can see your data".

| Order | Skill | Skip only when |
|---|---|---|
| 1 | [vibe-secrets](../vibe-secrets/SKILL.md) | never |
| 2 | [vibe-auth](../vibe-auth/SKILL.md) | no accounts, admin area or private data |
| 3 | [vibe-database](../vibe-database/SKILL.md) | no database or file storage |
| 4 | [vibe-input-api](../vibe-input-api/SKILL.md) | no forms, APIs or server code |
| 5 | [vibe-ai-safety](../vibe-ai-safety/SKILL.md) | no AI features |
| 6 | [vibe-dependencies](../vibe-dependencies/SKILL.md) | no packages or CI |
| 7 | [vibe-config](../vibe-config/SKILL.md) | never |
| 8 | [vibe-web-quality](../vibe-web-quality/SKILL.md) | no web pages |
| 9 | [vibe-clean-code](../vibe-clean-code/SKILL.md), review mode | never, but it comes last and never blocks launch by itself |

Say which were skipped and why. Collect all findings before fixing, unless you are in urgent mode: several problems often share one root cause.

Then challenge every Critical and High finding as `audit-rules.md` describes.

### 6. Fix

Follow the approval table in `audit-rules.md`. Fix the most serious first, one root cause at a time, and after each fix check both that the attack fails and that normal use still works.

Group the decisions you need into one short list instead of interrupting repeatedly. For each: what you recommend, what might break, whether it can be undone. When something needs their dashboard (replacing a key, turning on 2FA), walk them through it one click at a time, checking current provider docs because menus move.

### 7. Report

Save the files described in [references/report-template.md](references/report-template.md) and show the one-page result in chat.

### 8. Keep it safe

Offer to add [references/project-rules.md](../vibe-clean-code/references/project-rules.md) to the project's `CLAUDE.md` or `AGENTS.md`, so that future AI-written code follows the same rules. Suggest "check again" before each launch and after adding login, payments, uploads or AI.

## Undo

```bash
node <this-skill>/scripts/backup.mjs list <project>
node <this-skill>/scripts/backup.mjs restore <project> <backup-name>
```

For one change, reverse just that edit. For everything, confirm first, because a restore also overwrites edits they made since. The script takes a new backup before restoring and lists files created since without deleting them. Warn if the undo reopens a security hole. Code undo cannot reverse a replaced key, a database change, or a deployment.

## When to bring in a professional

Say so plainly when the app handles card numbers directly, health records, children's data, or large sums, or when there are signs that someone has already broken in. After a break-in, preserve the logs before cleaning up.

For valuable code and a bigger budget, mention [Cloudflare's security-audit skill](https://github.com/cloudflare/security-audit-skill): a much deeper multi-agent audit. It costs more, so it is the user's choice.
