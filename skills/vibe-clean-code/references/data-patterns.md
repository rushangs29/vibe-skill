# Data patterns

## Model
- Start from the questions the app asks ("latest 20 orders for this user"), then design tables and indexes for them.
- Store each fact once. Copy data only for a measured read problem, and write down what keeps the copy correct. Keep deliberate snapshots, such as the price at the time of purchase.
- Let the database enforce the truth: primary and foreign keys, `NOT NULL`, `UNIQUE`, `CHECK`. An app-only check loses to two simultaneous requests.
- Money: integer minor units or exact decimal, plus currency. Never floating point. Not all currencies have two decimals.
- Time: UTC timestamps with zone (`timestamptz`), shown in the user's zone. For a birthday use a date; for a future local appointment also store the zone name.
- Use real columns for what you filter, join or validate. JSON suits genuinely variable extras.
- Every user-owned or tenant-owned row carries its owner, and every query uses it.
- Decide up front what happens on delete, and how long personal data is kept.

## Read
- Select only needed columns. This is also a security rule: `SELECT *` sends password hashes to places you forgot.
- Avoid N+1 (a query for each row). Join, batch with `IN`, or use the ORM's include.
- Every list has a limit. Use cursor pagination on a stable, unique order for large or changing lists; offset is fine for small ones.
- Index foreign keys you join on and frequent filter + sort combinations. For a composite index, equality columns generally come first, then the sort or range. Confirm with `EXPLAIN` on realistic data; every index slows writes. `EXPLAIN ANALYZE` really runs the statement, so don't use it on writes outside a rolled-back transaction.
- Reuse connections. Serverless functions usually need the provider's pooler.

## Write
- Put changes that must succeed together in one transaction. Keep it short, with no network calls inside.
- For counters, stock and balances use an atomic conditional update and check the affected row count:
  ```sql
  UPDATE products SET stock = stock - 1 WHERE id = $1 AND stock > 0;
  ```
  Reading, calculating, then writing back loses updates.
- Make anything that can be retried idempotent: a unique idempotency key or provider event id, stored with the effect. Webhooks and queues deliver more than once.
- For a database change plus a message or email, record the job in the same transaction and send it afterwards (outbox).

## Migrations
- Every schema change is a reviewed, versioned file. Never edit one that has already run elsewhere.
- For live systems: add the new thing, fill it in batches, switch the code, and remove the old thing in a later release.
- Check for locks on large tables. Back up, and know how you would restore, before anything destructive.

## Cache
- First fix the query. Cache only when you can say who may see the entry, how long stale data is acceptable, and what clears it.
- Put the user or tenant in the key for private data. A shared key leaks one user's page to another.

## In memory
- `Map` or `Set` for repeated lookups instead of `find` inside a loop. Stream or batch large files. Put bounds on every cache, queue and buffer.
