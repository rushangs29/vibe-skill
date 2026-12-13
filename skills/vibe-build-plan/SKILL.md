---
name: vibe-build-plan
description: Breaks an agreed design into small, testable build steps with an order, checks, risks and a launch checklist that AI coding sessions can follow one at a time. Use when someone asks for a project plan, roadmap, task list, milestones or "what should we build first?", when a project is too big for one session, or to update progress and decide what comes next.
---

# Vibe Build Plan

Big requests make AI tools drift; small finished steps keep them honest. Read the other documents in `docs/` first. If there are none, agree on the goal and must-haves before planning.

## Slice it

- Each step delivers something a person can **see or try**, through screen, server and data together. "All the database, then all the screens" hides problems until the end.
- **Step 1 is a walking skeleton:** the thinnest real version, deployed to a private test address, with checks running. Deployment surprises are cheapest on day one.
- Do the riskiest unknown early, as a short experiment if needed.
- Build permissions, validation and error handling **inside** each step. A "security step" at the end never catches up.
- One step fits one focused session and can be undone by itself. Split any step with "and" in its name.
- Give sizes (S, M, L), not invented dates. If there is a deadline, cut scope and say what was cut.

## Template: `docs/04-build-plan.md`

```markdown
# <Product>: build plan
Updated: <date> · Next: Step 2

| Step | You'll be able to | Covers | Size | Status |
|---|---|---|---|---|
| 1 | Open a private test page | – | S | Done |
| 2 | Sign up and log in | R1 | M | Next |

## Step 2: Sign up and log in
- Needs: Step 1 · decision on email provider (owner)
- Build: <2 to 5 short items>
- Not now: social login
- Done when: <checks from R1, including who must be refused>
- Try it yourself: <3 clicks the owner can do>

## Owner's to-do
| What | Needed before | Cost |
|---|---|---|
| Buy domain | Step 6 | |

## Launch checklist
- [ ] Every must-have works on a phone and a computer
- [ ] `vibe-secure-all` shows no launch blockers
- [ ] Backup restored once as a test
- [ ] Error and cost alerts reach a real person
- [ ] Privacy page and contact details are true
- [ ] Way to roll back is tested
- [ ] No test accounts, test keys or sample content

## After launch
Ideas and "later" items, in order of value.
```

Detail only the next two or three steps. Later ones stay one line, since building teaches you things.

## Working through it

For each step: re-read the relevant documents → build → run the checks → let the owner try it → mark the status → update any document that changed. Mark a step Done only when its checks passed, and say what wasn't checked. When something new appears, put it in "After launch" unless a must-have fails without it.

## Check

- Every must-have belongs to a step, and every step covers a must-have or removes a risk.
- No step waits for a later one. Things only the owner can do, such as accounts, domains and legal text, are listed early.
