---
name: vibe-tech-design
description: Writes the technical design document that turns requirements into buildable detail, covering data model, permissions, screens, API contracts, errors, logging and tests. Use when someone asks for a technical document, TDD, design doc, database schema plan, API spec or "how exactly will this work?", and before building a feature that touches several files, stored data, permissions or money.
---

# Vibe Technical Design

Settle the details an AI would otherwise guess differently in each session: names, shapes, rules and failures. Read the requirements, architecture and existing code first, and don't reopen agreed choices without saying so.

Use one document for the first version. For a large later feature, add `docs/designs/<feature>.md` with only the relevant sections.

## Template: `docs/03-technical-design.md`

````markdown
# <Product>: technical design
Status: Draft | Agreed · Updated: <date> · Covers: R1 to R5

## Data
```mermaid
erDiagram
  USER ||--o{ BOOKING : makes
```
### bookings
| Field | Type | Rules | Private? |
|---|---|---|---|
Owner · unique rules · indexes and the query each serves · what happens on delete

## Permissions
| Action | Visitor | Customer | Admin | Enforced in |
|---|---|---|---|---|
| Read a booking | No | Own only | All | Database rule and server |

## Screens
| Screen | Who | Shows and does | Empty, loading, error | Covers |
|---|---|---|---|---|

## Server actions and APIs
### Create booking (R2)
Who · input and limits · steps · success reply · errors (code, message shown) · rate limit · safe to repeat?

## Tricky parts
Status changes, two people at once, time zones, money, background jobs, outside service down.

## Logs and alerts
Events recorded, what is never logged, what wakes someone up.

## Tests
| Covers | Test | Type |
|---|---|---|

## Changing live data
Only if there is an existing system: steps, backup, how to go back.
````

## Think it through

- **Data first.** Follow [data patterns](../vibe-clean-code/references/data-patterns.md). Prefer database rules over promises in code.
- **Permissions are the most valuable table here.** Fill in every box, including "No". A blank is a future data leak. Test the "No" boxes too.
- **For each action, ask:** what if it happens twice, at the same moment, halfway, or by the wrong person?
- Draw a state diagram when something has more than three statuses, and say who may make each change.
- Keep it to contracts and rules. Don't write the code in the document: it goes stale, and the real code is the better place.
- Follow [logging and errors](../vibe-clean-code/references/logging-errors.md) for error shape and events.

## Check

- Each must-have maps to a screen or action **and** a test. Nothing extra has crept in.
- Field, role and status names are identical in every table.
- Another developer could build it without asking what happens when something fails.
- Anything uncertain is listed, with a small experiment to settle it.
