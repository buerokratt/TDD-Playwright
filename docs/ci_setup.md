# CI SETUP

Two GitHub Actions workflows live in `.github/workflows/`. Both take Node.js from `.nvmrc`, install with `npm ci` from `package-lock.json`, and give the workflow token `read` access to the repository. Neither workflow uses GitHub secrets or variables.

## Pull Request Static Checks

`.github/workflows/pr-checks.yml` runs on every pull request. The job runs three checks (Prettier, ESLint and type): `npm run format:check`, `npm run lint:check`, and `npx tsc --noEmit`. New push to the same pull request cancels the check that is still running.
The same three commands are the local check. Additionally, `npm run lint:fix` applies ESLint fixes and `npm run format:fix` rewrites formatting.

## Playwright Tests

`.github/workflows/playwright-tests.yml` runs the suite against a stand. It sets `CI=true`. In that mode the config uses 4 workers (`widget` project is an exception and uses 1 worker), 2 retries, and forbids the use of `test.only`/`describe.only` in the code. The GitHub reporter writes annotations on the run, and the HTML report is kept for download rather than opened on the runner.
The job stops after 30 minutes at the moment. `npx playwright install --with-deps` downloads Chromium, Firefox, and WebKit and installs the system libraries the GitHub runner needs to launch them. `npm ci` alone does not install them. `auth` logs in and `setup` prepares office opening hours before the selected project — every suite project depends on those two.

The job runs on a schedule every day at 22:00 UTC (00:00 in Tallinn in winter and 01:00 in summer), GitHub only fires it from the default branch. The same workflow can also be started by hand from _Actions → Playwright tests → Run workflow_, once the file is on the default branch (the form there is where you choose the stand and the project). A pull request starts this workflow only when it changes `playwright-tests.yml`, and then the run uses the file from that branch.
A scheduled run and a pull-request run have no form values, so both use `stage` and `smoke-chromium`. Runs against the same stand share one queue, and a new run waits for the one already in progress.

Finished or failed run uploads two artifacts and keeps them for 14 days. A cancelled run uploads nothing. `playwright-report` is the HTML report: download it and open `index.html`. `test-results` holds the screenshots, video, and traces of the failed tests.
