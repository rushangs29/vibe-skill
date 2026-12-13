---
name: vibe-start
description: Plans a new app or website before any code is written, in plain language for people who cannot code. Decides which documents the project needs, asks a few questions, and creates the requirements, architecture, technical design and build plan. Use when someone has an app idea, says "I want to build...", "start a new project", "what documents do I need first?" or "plan this before coding", or when a project with no plan is about to gain login, payments or private data.
---

# Vibe Start

Turn an idea into just enough writing that the AI builds the right thing, and the owner can check it. The owner decides what the product does; you handle the technical choices and explain them simply.

Documents have a cost: every page must be read, and wrong pages mislead later sessions. Write what changes a decision and skip the rest.

## 1. Pick the size

| Size | Looks like | Documents |
|---|---|---|
| **Small** | Landing page, portfolio, simple tool; no accounts or private data | One file: `docs/brief.md` (below) |
| **Standard** | Accounts, database, dashboard, shop with hosted checkout, AI feature | The four documents below |
| **Serious** | Health, children's or financial data, marketplace payouts, several organisations' data, existing users to migrate | The four, in more depth, plus professional legal or security review before launch |

When between two sizes, choose by the **worst thing that could go wrong**, not by the number of screens. Tell the user the size and why, in one sentence. If the request is a small change to an existing app, skip all this and just build it.

## 2. Ask, but not much

Read what exists first: the conversation, notes, designs, code. Then ask at most five questions in one go, choosing those whose answers change what gets built, and offer a suggested answer to each:

1. Who is it for, and what problem do they have today?
2. What is the one thing they must be able to do in the first version?
3. Will people log in, pay, upload, or enter private information? Who may see what?
4. Where are the users, and roughly how many at first?
5. Any deadline, monthly budget, or tool you already use?

"I don't know" is fine: choose a sensible default and list it as an assumption. Don't ask beginners to choose a database or framework; recommend one. If you can't ask, finish the documents with clearly marked assumptions.

## 3. Write the documents

Read each skill and follow it, in this order, because each builds on the last:

| Step | Skill | Creates | Answers |
|---|---|---|---|
| 1 | [vibe-requirements](../vibe-requirements/SKILL.md) | `docs/01-requirements.md` | What are we building, and for whom? |
| 2 | [vibe-architecture](../vibe-architecture/SKILL.md) | `docs/02-architecture.md` | What are the big parts, and why these? |
| 3 | [vibe-tech-design](../vibe-tech-design/SKILL.md) | `docs/03-technical-design.md` | How exactly do data, screens, permissions and APIs work? |
| 4 | [vibe-build-plan](../vibe-build-plan/SKILL.md) | `docs/04-build-plan.md` | What do we build first, and how do we know it works? |

After step 1, show a short summary and get the owner's agreement before designing, since a wrong requirement makes everything after it wrong. If they asked for everything at once or can't answer now, continue and mark the documents "Draft".

If the project already keeps its documents somewhere else or uses another format, follow that. Never overwrite an existing document without reading it and saying what will change.

### Small projects: `docs/brief.md`

One page: who it's for · the goal · pages and what each contains · look and feel · not included · assumptions · how we'll know it works · hosting and monthly cost.

## 4. Check them against each other

- Every must-have requirement (R1, R2…) appears in the design and in a build step.
- Nothing appears in the design that no requirement asked for.
- The names of things, roles and permissions match everywhere.
- Every private piece of data has an owner, someone allowed to see it, and a rule for deletion.
- Open questions are listed, not hidden as facts. Prices, limits and laws are checked against current sources or marked unverified.

## 5. Hand over

Show a one-page summary in chat: what we'll build, what we won't yet, the main choices with one reason each, likely monthly cost, biggest risks, and the decisions needed. Don't make a beginner read four files to say yes.

Then, with their approval:

1. Set up the project with [vibe-clean-code](../vibe-clean-code/SKILL.md) in its "Set up" mode. Its rules tell every later session to read `docs/` and keep it true.
2. Build the first slice of the plan.
3. Run [vibe-secure-all](../vibe-secure-all/SKILL.md) before launch.

**Planning ends here.** This applies to small projects too, however quick they'd be to build. Code written now would lock in guesses the owner hasn't seen. "Use your best guess" or "I can't answer questions" permits assumptions in the documents; it doesn't approve the build. Create only the documents, then stop and ask whether to start. Continue into code only if they asked for the finished product as well as the plan.
