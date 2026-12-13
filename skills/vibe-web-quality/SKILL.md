---
name: vibe-web-quality
description: Checks that web pages are usable, accessible, mobile-friendly, fast, findable and honest about privacy before launch. Covers forms, loading and error states, keyboard use, contrast, Core Web Vitals, SEO, link previews and cookie consent. Use when designing, building, reviewing or launching a website, landing page or app screen, or when a page looks broken on phones, loads slowly or doesn't appear in Google.
---

# Vibe Web Quality

Follow [the shared audit rules](../vibe-secure-all/references/audit-rules.md) for approvals and re-testing. This skill checks whether a design works. For visual style, follow the project's design system or a design skill.

Report by effect on visitors: **Blocks people** (can't sign up, pay or read), **Hurts**, **Polish**. Don't restyle a page the user is happy with.

## Look at the real page

Run it and look, when a browser is available: 360 px, tablet and desktop widths; 200% zoom; long names, empty data, and a slow or failed request. If you could only read code, say so.

**Main journey**
- A visitor can tell within a few seconds what this is and what to do next.
- Every link and button works. No lorem ipsum, fake reviews, invented numbers or dead social links: vibe-coded pages often ship with these.
- Loading, empty, error and success states exist. Helpful 404 page. Errors say how to recover, and typed text isn't lost.

**Accessibility (aim for WCAG 2.2 AA)**
- Everything works by keyboard, in a logical order, with visible focus. Dialogs hold focus, close with Escape and return focus.
- Use real `<button>`, `<a>`, `<label>`, headings and landmarks before ARIA. One clear page title; page language set.
- Text contrast at least 4.5:1, or 3:1 for large text and interface parts. Never color alone.
- Useful `alt` on meaningful images and empty `alt` on decoration. Captions for video.
- Form errors are connected to their field and announced. Targets are at least 24×24 px, and preferably about 44 px on touch.
- Respect `prefers-reduced-motion`. Nothing flashes more than three times a second.
- Automated tools find only part of this; a keyboard pass is essential.

**Forms**
- Visible labels, right input type, `autocomplete`, paste allowed, double submission prevented. Ask only for what is needed. Check on the server too, using [vibe-input-api](../vibe-input-api/SKILL.md).

**Mobile:** no sideways scrolling, input text 16 px or more, nothing hidden by notches or the keyboard, no hover-only features.

**Speed:** LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1. Usually images, fonts, third-party scripts, then JavaScript. See [performance](../vibe-clean-code/references/performance.md).

**Being found**
- Unique title and description, one canonical address, sharing image, sitemap, sensible `robots.txt`. Content is present in the HTML. Staging has `noindex`, and **production doesn't**.
- `robots.txt` hides nothing: it's a public list. Structured data must match what the page shows.

**Privacy and trust**
- List what is collected and which third parties receive it, including analytics, fonts, embeds and AI. The privacy page should match reality.
- Where consent is required, optional trackers wait for it, and refusing is as easy as accepting. Rules depend on where visitors live: flag it, and recommend legal advice instead of declaring compliance.
- Clear contact details, prices, and renewal and cancellation terms. No tricks such as hidden costs or fake countdowns.
- Image, font and icon licenses allow this use.

## Finish

Fix clear defects, but ask before changing wording, branding or layout. Re-check at phone width, by keyboard, and with Lighthouse or axe if available. Give measured numbers only. For deeper guidance, see [web-quality-skills](https://github.com/addyosmani/web-quality-skills) and [Web Interface Guidelines](https://github.com/vercel-labs/web-interface-guidelines).
