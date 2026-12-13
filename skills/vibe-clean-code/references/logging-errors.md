# Logging and errors

## Log so that 3 a.m. questions have answers
What failed, for whom, since when, and which request? Write structured events (JSON in production) through one shared logger, to standard output unless the platform needs otherwise.

```ts
logger.info({ event: 'order.paid', requestId, userId, orderId, durationMs }, 'Order paid');
logger.error({ event: 'payment.failed', requestId, orderId, provider: 'stripe', err }, 'Payment failed');
```

Use the project's existing logger. If there is none, a small wrapper around the platform's output is enough to start; choose an established library such as `pino` (Node) or standard `logging` (Python) when needs grow.

| Level | Use for |
|---|---|
| error | Something failed and a person should look |
| warn | Unexpected but handled: retry succeeded, limit nearly reached |
| info | Business events and one line per request |
| debug | Development detail; off in production |

- Keep event names stable and put changing values in fields, so they can be counted.
- Create or accept a request id at the edge, pass it through, and return it with errors so a user can quote it. Accept only a validated format from outside.
- Log an error once, where it is handled. Logging and rethrowing at each layer gives five alerts for one failure.

**Always record:** login success and failure, password or permission changes, denied access, admin actions, payments, data exports and deletions, rate limits triggered, failed background jobs, outside-service failures with duration.

**Never record:** passwords, tokens, cookies, authorization headers, API keys, card data, full request bodies, reset links, private messages or AI prompts by default. Prefer internal ids to emails. Redact in the logger, not by remembering each time.

Limit who can read logs and how long they are kept. Alert on symptoms users feel (error rate, slow responses, failed payments, spending), and send a test alert to prove it arrives.

## Errors
- Separate expected problems (bad input, not found, no permission) from bugs. Return the first as clear results; let bugs reach one central handler.
- Users get a plain message, what to do next and a request id. Details stay in the log.
- Keep one API shape, for example `{ "error": { "code": "EMAIL_TAKEN", "message": "...", "requestId": "..." } }`, with honest status codes: 400/422 invalid, 401 not signed in, 403 not allowed, 404 missing or hidden, 409 conflict, 429 too many, 500 our fault.
- Never `catch {}`. Add context and keep the original: `throw new Error('Could not load invoice', { cause: err })`.
- **Fail closed:** if a permission, payment or signature check errors, the answer is no.
- Clean up with `finally` or the language's equivalent. Roll back partial work.
- Shut down gracefully: stop accepting work, finish what is running, close connections.
