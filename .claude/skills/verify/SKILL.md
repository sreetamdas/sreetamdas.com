---
name: verify
description: Prove a sreetamdas.com change works in the built site. Use when asked to verify, test or check a page, route, API or content change, locally or on staging.
---

# Verify sreetamdas.com

`AGENTS.md` says not to run scripts until told to. A request to verify is that
instruction, for the commands here.

## 1. Test the built site

The browser tests run against the built output on port 5045, not the dev server,
so build first:

```bash
pnpm build
pnpm db:migrate:local   # once per checkout
pnpm test:e2e           # e2e/site, rwc and foobar specs
```

For one flow: `pnpm test:e2e -g "<test name>"`. API and Worker changes also need
`pnpm test:unit` and `pnpm test:workers`.

## 2. Look at the page

Serve it with `pnpm exec vp preview --host 127.0.0.1 --port 5045`. Wait for
`<html data-hydrated="true">` before clicking: earlier clicks are dropped.

- Load the page directly and by in-app navigation.
- Widths 1280 and 375, light and dark, with no horizontal overflow.
- No console errors.
- For content, check the title, description and canonical link too.
- Compare with neighbouring pages. New work should look like the rest of the site.

## 3. Check staging, when it was pushed to `dev`

Follow "Staging Verification Loop" in `AGENTS.md`.

## Report

Give the URLs, widths and themes checked, and the test results. Say plainly what
you did not check.
