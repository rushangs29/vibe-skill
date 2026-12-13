# Performance

Measure, fix the biggest cost, measure again. Targets for real visitors at the 75th percentile: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1. Lab tools estimate; field data decides.

| Symptom | Look at first |
|---|---|
| Slow first byte | Queries, sequential awaits, cold starts, region far from the database |
| Slow main content | Hero image size and priority, render-blocking CSS/JS, fonts, client-only rendering |
| Sluggish clicks | Long JavaScript tasks, large re-renders, heavy third-party scripts |
| Page jumps | Images, ads and embeds without reserved space; late fonts |
| Slows as data grows | Missing index, N+1, unbounded list, nested loops |
| High bill | Polling, missing cache, oversized payloads, repeated AI calls |

## Server
- Start independent work together: `const [user, posts] = await Promise.all([getUser(id), getPosts(id)])`. Don't begin private work before the permission check passes.
- Move slow work the user needn't wait for (email, reports, image processing) to a durable job. Work left running after a serverless response may be killed.
- Compress text, cache static files with hashed names for a long time, and never put private responses in a shared cache.

## Browser
- Send less JavaScript: keep static content on the server, load heavy widgets when needed, and check a package's size before adding it.
- Images: right dimensions, modern format, `width` and `height` set. Lazy-load those below the fold, never the main one.
- Virtualize very long lists. Debounce search and cancel outdated requests.

## React and Next.js
- Fetch on the server where possible and stream slow parts with Suspense. Avoid chains where each component waits for its parent's fetch.
- Compute values while rendering; use effects only to sync with something outside React.
- Keep state near where it is used. Use stable ids as keys. Never define a component inside another.
- Add `memo`, `useMemo` and `useCallback` when the profiler shows a need, and check whether the React Compiler already does it.
- Pass client components only the fields they need. Everything passed is visible to the visitor.
- Caching defaults differ between Next.js versions: check the installed version's docs.

For more React detail, see [Vercel's React best practices](https://github.com/vercel-labs/agent-skills/tree/main/skills/react-best-practices).
