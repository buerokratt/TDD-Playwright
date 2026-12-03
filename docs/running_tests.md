# Running Tests

Minimal guide for local, Docker, and CI runs.

Quick links: [Local](#local) | [Docker](#docker) | [CI](#ci-github-actions)

## Local

### Setup

```bash
npm install
npx playwright install --with-deps
```

### Run

```bash
npm test
npm run test:test
npm run test:stage
npm run test:test:chromium
npm run test:test:firefox
npm run test:test:webkit
```

### Stand preconditions

The `setup` project writes these before any test starts, so a local run needs nothing set by hand:

- Administration -> Office opening hours, for the widget served at the environment's customer URL: **Working hours are 24/7 = Yes**, **Use customer service = Yes**.

Nothing else on that page is touched: the notices keep whatever the back office holds, because the tests read their wording from there rather than assuming it. One test in `tests/e2e/chats/chat.flow.ts` switches **Use customer service** off on purpose and puts the configuration back when it ends; if it is killed mid-run, the next run's `setup` switches it on again.

Both switches matter because the bot offers an operator only when **the office is open AND an operator is online**:

| Opening hours | Operator                                | What the bot does                                           |
| ------------- | --------------------------------------- | ----------------------------------------------------------- |
| 24/7          | Present                                 | offers an operator, the chat reaches the queue              |
| 24/7          | Away                                    | shows the "no operator available" notice and a contact form |
| closed        | Present or Away                         | shows the "outside working hours" notice                    |
| any           | any, with **Use customer service = No** | never offers one: shows the "bot cannot answer" notice      |

The two 24/7 rows were measured on the `test` stand on 21.08.2026, the last one by the test that switches **Use customer service** off. The closed rows are what the back office is specified to do: nothing here ever shuts the hours, so no test covers them.

`tests/e2e/chats/chat.flow.ts` switches **Use customer service** off and matches on the "bot cannot answer" notice, leaving the hours at 24/7; the routing test needs the hours open _and_ the operator Present, because at 24/7 with the operator Away the chat never reaches the queue.

Not covered by these tests, in case a later one needs it: the time zone the server reads the daily windows in (they are stored as bare `"11:00"`), which branch shows `organizationOutsideWorkingHoursMessage`, and whether national holidays and weekend switches change the bot's answer.

### Examples

```bash
npm run test:test -- --project=smoke-chromium
npm run test:test -- --project=tests-chromium tests/admin/services
npm run test:test -- --debug
npx playwright test tests/admin/services/functionality
npx playwright test -g "Create service"
```

### Code quality

```bash
npm run lint
npm run lint:fix
npm run format
npm run format:check
```

### Report

- Raw results in `test-results/`
- HTML report in `playwright-report/`
- Open with `npx playwright show-report`

## Docker

### Build & Start

```bash
docker compose up -d --build
```

### Run

```bash
docker compose exec playwright npx playwright test
```

### Examples

```bash
docker compose exec playwright npx playwright test --project smoke-chromium
docker compose exec playwright npx playwright test tests/smoke
docker compose exec playwright npx playwright test tests/admin/services
docker compose exec playwright npx playwright test -g "Create service"
docker compose exec -e ENV=stage playwright npx playwright test --project tests-chromium
```

### Stop

```bash
docker compose down
```

### Report

- Raw results in container path `test-results/`
- HTML report served from container on `http://localhost:9323`
- If needed locally, copy artifacts from container or run the same tests locally

## CI (GitHub Actions)

Pull requests run type, lint and format checks only, see `docs/ci_setup.md`. Tests against a stand are run locally or in Docker as described above.
