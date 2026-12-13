# Report template

Write two files in the project, then show the short one in chat. They describe weaknesses, so first make sure `.vibe-security/` is in `.gitignore`, and check it is not inside a folder the site publishes.

## `.vibe-security/report.md`: one page, plain language

```markdown
# Safety check: <project>, <date>

🔴 DON'T LAUNCH YET: <n> urgent problems

## Do these first
1. **Strangers can read your customer list**
   - What could happen: anyone could copy every name and email.
   - Status: fix ready, needs your OK.

## Fixed for you
- <result in one line each>

## Can wait
- <one line each>

## Couldn't check
- <what, why, and how to find out>

Restore point: <backup name>. To reverse the code changes, say "undo everything".
```

Choose the headline honestly:

| Headline | When |
|---|---|
| 🔴 DON'T LAUNCH YET | Any Critical or High is still open, or a leaked key is not replaced |
| 🟡 LAUNCH WITH CARE | Medium issues remain, or an important area couldn't be checked |
| 🟢 NO LAUNCH BLOCKERS FOUND | Important areas were checked and nothing above Low is open |

If the site is already live, say "FIX NOW" instead of "DON'T LAUNCH YET" and suggest temporarily switching off the exposed feature.

A problem is fixed only when its re-test passed. Number the open items so "explain number 2" works, and keep the numbers the same between runs. If there are many, show the five most important and point to the technical report.

## `.vibe-security/technical.md`: for a developer

- Scope: commit, date, what ran, what was skipped and why
- Map: users and roles, valuable data, ways in
- Every finding in the format from `audit-rules.md`
- Hardening suggestions, kept separate
- Candidates you rejected and why, so they aren't re-investigated
- Files changed and the exact test commands with their results
