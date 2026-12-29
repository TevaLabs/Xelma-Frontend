# End-to-end tests

Run the full Playwright suite locally with:

```sh
pnpm run test:e2e
```

Run only the browser-based axe scans with:

```sh
pnpm exec playwright test e2e/accessibility.spec.ts
```

The axe scan covers `/` and `/dashboard` in Chromium and fails when axe reports `serious` or `critical` accessibility violations.

The suite also includes smoke coverage across critical routes (`/`, `/dashboard`, `/leaderboard`, `/connect`) and unknown-route 404 error recovery.

The `/connect` landmark smoke test in `e2e/smoke.spec.ts` runs without a real Freighter extension and verifies that the `main`, `navigation`, and `contentinfo` landmarks plus the primary `h1` heading render with zero uncaught `pageerror` events.
