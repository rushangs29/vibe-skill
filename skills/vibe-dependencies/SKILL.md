---
name: vibe-dependencies
description: Checks packages, lockfiles and CI workflows for known vulnerabilities, malicious or made-up package names, outdated or unused dependencies and unsafe automation, then updates them safely. Use before installing a package an AI suggested, when running npm audit or pip-audit, when updating or removing packages, cleaning unused files, or reviewing GitHub Actions.
---

# Vibe Dependencies

Follow [the shared audit rules](../vibe-secure-all/references/audit-rules.md) for evidence, severity, approvals and re-testing. Optional starting point: `node ../vibe-secure-all/scripts/scan.mjs <project>` (path relative to this skill) lists leads to read, not findings.

Installing a package runs a stranger's code on your machine. AI tools sometimes invent package names, and attackers register those names. Existing on the registry doesn't prove a package is the right one.

## Before adding

Do you need it, or can the platform or an existing package do it? Follow the link from the project's official documentation, and check exact spelling, source repository, age, recent releases and install scripts. Be wary of brand-new packages and versions published in the last few days.

## Check

1. One package manager, with a committed lockfile. CI and hosting use the exact lockfile (`npm ci`, `pnpm install --frozen-lockfile`).
2. Known vulnerabilities: the manager's audit command, or `osv-scanner` if installed. These send package names and versions to an outside service; skip them if the user wants no outside calls. Never rely on memory for which versions are vulnerable.
3. For each alert ask: is it used in production, and is the vulnerable part reachable? Update internet-facing framework and login packages first. Don't repeat a scary total with no explanation.
4. `latest`, `*`, and packages from Git branches or plain URLs. Unexpected install scripts. Unsupported runtimes and frameworks.
5. Third-party scripts on pages: each can read what visitors type. Remove unneeded ones, keep them off login and payment pages, and use `integrity` for fixed CDN files.
6. **CI:** minimal `permissions`; third-party actions pinned to a full commit hash; no secrets or write token for untrusted pull-request code (especially `pull_request_target` with a checkout of the PR); no issue titles or branch names inserted directly into shell commands.
7. **Coding tools:** review MCP servers, skills and editor rules like dependencies. They can read files and run commands.

## Fix

- Patch and minor updates in small groups; then build, test and click through the main journey.
- Major updates separately, after reading the migration guide and asking.
- Never run `npm audit fix --force` blindly: it can install breaking versions, or even downgrade.
- If no fix exists, replace the package, disable the affected feature, or record why it isn't reachable.
- Offer automatic update PRs, with a short delay before brand-new versions.

**Unused things:** tools such as `knip` or `depcheck` give candidates, not proof. Check dynamic imports, config files, scripts, CLIs, plugins and framework conventions. Show the list, get approval, remove in small groups, then build. Don't remove files merely because nothing imports them; content, migrations and legal pages often look unused.

If a **malicious** package was installed, removing it isn't enough: treat every secret on that machine or CI runner as stolen and replace them from a clean machine.
