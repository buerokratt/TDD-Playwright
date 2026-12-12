# Running Tests

How to run the suite on your machine, in Docker, and from GitHub Actions. `npm run test:test` and `npm run test:stage` choose the stand. A project name such as `SMOKE-CHROMIUM` chooses which tests run, and `AUTH` logs in before them.

## Local

#### _SETUP & ENVIRONMENT VARIABLES:_

From the repo root, with the Node version in `.nvmrc`. The first command installs the project. The second downloads Chromium, Firefox, and WebKit, and the system libraries they need to launch.

```bash
npm install
npx playwright install --with-deps
```

Nothing requires a `.env` file. If you add one in the repo root, the suite reads it. It can set `ENV` to `test` or `stage`. When `ENV` is unset, the suite uses `test`. `npm run test:test` and `npm run test:stage` set `ENV` for that command, so they take precedence over the file.
The GitHub workflow sets `CI`. With `CI` set, the suite uses 4 workers. A local run uses 2. Pass `--workers` to override one run. The `WIDGET` and `FLOW` projects always use 1 worker.

#### _RUN & CODE QUALITY & REPORTS:_

`npm test` runs every project on the stand `ENV` already has. `npm run test:test` and `npm run test:stage` set the stand, then do the same. `npm run test:test:chromium` is the test stand in Chromium only. The same ending exists for Firefox, WebKit, and for `test:stage`.

```bash
npm run test:test
npm run test:stage
npm run test:test:chromium
```

`--project` runs that project and the projects it depends on, so `SMOKE-CHROMIUM` also runs `AUTH`. A path after the project limits the run to those files. `-g` limits it to tests whose title matches. `--debug` opens the inspector.

```bash
npm run test:test -- --project=SMOKE-CHROMIUM
npm run test:test -- --project=TESTS-CHROMIUM tests/admin/services
```

`lint:check` and `format:check` fail when they find a problem. `lint:fix` and `format:fix` rewrite the files.

```bash
npm run lint:check
npm run format:check
```

Failed test leaves a screenshot, a video, and a trace in `test-results/`. The HTML report is written to `playwright-report/`.

```bash
npx playwright show-report
```

## Docker

```bash
# BUILD & START
docker compose up -d --build

# RUN
docker compose exec playwright npx playwright test

# EXAMPLES
docker compose exec playwright npx playwright test --project SMOKE-CHROMIUM
docker compose exec playwright npx playwright test tests/smoke
docker compose exec playwright npx playwright test tests/admin/services
docker compose exec playwright npx playwright test -g "Create service"
docker compose exec -e ENV=stage playwright npx playwright test --project TESTS-CHROMIUM

# STOP
docker compose down

# REPORTS
# Raw results in container path `test-results/`. HTML report served from container on `http://localhost:9323`. If needed locally, copy artifacts from container or run the same tests locally.
```

## CI (GitHub Actions)

Every pull request runs format, lint, and the type check. The Playwright tests workflow runs `SMOKE-CHROMIUM` against `stage` every night, and it can be started manually from _Actions → Playwright tests → Run workflow_ (the form there is where you choose the stand and the project). A finished or failed run keeps `playwright-report` and `test-results` for 14 days. See `docs/ci_setup.md`.
