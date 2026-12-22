# Quality Gate v1 — installation notes

This bundle adds a Playwright browser test suite, a mocked Supabase Auth/cloud test harness, an axe accessibility audit, and a GitHub Actions workflow. It does not alter the website's production JavaScript or HTML.

## Requirements

- Node.js 20 or newer
- npm
- Python 3 (used by Playwright's local static server)

## Install in the project root

Copy the bundle contents into the repository root, preserving the directory structure. Then run:

```bash
npm install
npx playwright install chromium
npm test
```

Commit `package.json` and `package-lock.json` together. GitHub Actions uses `npm ci`, so the lockfile must be included.

## Commands

```bash
npm test
npm run test:headed
npm run test:ui
npm run test:accessibility
npm run test:report
```

## Test design

- Browser tests use a local Python server; they do not require deployment to GitHub Pages.
- Supabase calls are mocked. No real account is created, no email is sent, and no real cloud row is read or written by these automated tests.
- The accessibility test attaches the complete axe JSON report. The first CI gate fails on critical violations while reporting all other findings for remediation.
- The tests use isolated browser contexts and clear local/session storage before each test.

## Live checks still required

After the automated tests pass, manually verify a real email confirmation, password reset, login, logout, and cloud snapshot using a test Supabase account. Do not use your personal production account for destructive restore/reset testing.
