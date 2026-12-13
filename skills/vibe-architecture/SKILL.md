---
name: vibe-architecture
description: Creates a simple architecture document with a system diagram, technology choices and reasons, security boundaries, hosting, cost and decision records (ADRs). Use when someone asks for an architecture document, system design, tech stack, "which database or framework should I use?", a diagram of how the app fits together, or why a technical choice was made, and before adding a major new part such as payments, AI or a second service.
---

# Vibe Architecture

Record the few choices that are expensive to change, and why they were made. Read `docs/01-requirements.md` first; if there is none, get the must-haves and private data clear before choosing technology. For an existing project, document what the code really does, and label proposed changes.

## Choose simply

- **Default to one app, one database, one host.** Add a queue, cache, microservice or second database only when a requirement needs it, and name the requirement.
- Prefer popular, well-documented technology that the owner's AI tools and future developers will know, and what the project already uses.
- Buy the risky parts: login, payments, email, and file storage.
- Compare two or three realistic options for each major choice on fit, cost now and at 10×, lock-in, and how much care it needs. Then recommend one.
- Check current versions, prices, free-tier limits and end-of-support dates in official sources, and note the date. Mark anything you couldn't check.

## Template: `docs/02-architecture.md`

````markdown
# <Product>: architecture
Status: Draft | Agreed · Updated: <date>

## The short version
3 to 5 plain sentences: the parts and how a request flows through them.

## Around the system
Who and what connects to it.

## Main parts
```mermaid
flowchart LR
  user([Customer]) -->|HTTPS| app[Web app]
  app -->|queries as signed-in user| db[(Database)]
  app -->|creates checkout| pay[Payment provider]
  pay -->|signed webhook| app
```
| Part | Job | Technology | Why |
|---|---|---|---|

## Security boundaries
| Crossing | What could go wrong | Protection |
|---|---|---|
Where secrets live, where permission is checked, and which outside services receive private data.

## Running it
Development, test and live environments (separate data) · hosting and region · deploy and roll back · backups, with how much data loss and downtime is acceptable · logs and alerts.

## Cost
| Item | At launch | At 10× | Checked on |
|---|---|---|---|

## Risks
| Risk | Sign it's happening | Plan |
|---|---|---|

## Decisions
### D1. <decision>: <date>, Accepted
- Why a choice was needed (R-numbers)
- Options considered
- Chosen, because
- What we give up, and when to reconsider
````

Write a decision record only where a reasonable person might choose otherwise or it's hard to reverse. Usually 3 to 6. When one changes, mark the old one "Replaced by D7" rather than erasing it, so nobody repeats the debate. Move them to `docs/decisions/` if they outgrow the file.

## Check

- A non-technical owner can follow the short version and diagram. Every arrow says what moves.
- Every part traces to a requirement. Every must-have and quality number has a home.
- For each boundary ask: what if someone fakes this, reads this, floods this, or this service is down? Details belong in [vibe-auth](../vibe-auth/SKILL.md), [vibe-database](../vibe-database/SKILL.md) and [vibe-ai-safety](../vibe-ai-safety/SKILL.md).
- The diagram renders, and matches the table.
