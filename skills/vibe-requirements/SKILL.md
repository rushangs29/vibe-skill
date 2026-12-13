---
name: vibe-requirements
description: Writes a clear product requirements document (PRD) that says who a product is for, what it must do, what is left out, and how to tell that each part works. Use when someone asks for a PRD, requirements, spec, scope, user stories or MVP, when an app idea is vague, or when features keep growing. Also use to update requirements when the product changes.
---

# Vibe Requirements

Write **what** and **why**, not how. No frameworks or table names here. The test of a good requirement: the owner can read it and say "yes, that's it", and a tester can tell whether it was met.

For a new project with several documents to write, start from [vibe-start](../vibe-start/SKILL.md).

## Work

1. Read what exists. Ask only what would change the product, with a suggested answer.
2. Find the one journey that makes the product worth using. Everything that journey doesn't need is a candidate for later.
3. Challenge gently: features copied from big products, roles nobody has, data with no use. Collecting less data means less to protect.
4. Walk through the unhappy paths: empty, wrong, twice, too many, no internet, changed their mind, leaves the company.
5. Mark guesses as assumptions. Don't invent research, quotes, market sizes or laws.

## Template: `docs/01-requirements.md`

```markdown
# <Product>: requirements
Status: Draft | Agreed · Updated: <date>

## In one sentence
<Who> can <do what>, so that <benefit>.

## Problem
What happens today, and why it isn't good enough.

## People
| Who | Wants to | May see and do |
|---|---|---|

## Must have (first version)
### R1. <short name>
As a <person>, I can <action>, so that <benefit>.
Works when:
- Given <situation>, when <action>, then <visible result>.
- Given <problem case>, when <action>, then <what they see>.

## Later
- L1. <feature>, and why it can wait

## Not doing
- <things people may expect, but won't get>

## Information we keep
| Information | Why needed | Private? | Keep how long |
|---|---|---|---|

## Quality needs
Only ones that matter here, with numbers: speed, number of users, languages, devices, accessibility (WCAG 2.2 AA), downtime tolerated, budget.

## Success
1 to 3 measurable signs, with where the number comes from.

## Assumptions and open questions
| # | Assumption or question | If wrong | Who decides |
|---|---|---|---|
```

## Check

- The first version has about 3 to 8 must-haves. With more, ask what could wait.
- Every must-have has a normal and a problem case. "Fast", "easy" and "secure" are replaced by something observable.
- Each person's limits are written as well as their abilities: "Staff can't see salaries."
- Ids never get reused, because later documents point to them.

Finish by asking for agreement on the must-haves, the "not doing" list, and any assumption that would change the product.
