# Bürokratt Playwright Test Suite

This repository contains the current Playwright-based automated test suite for the **Bürokratt admin interface, chat widget, and selected API-facing flows**.

Playwright is an end-to-end browser automation framework; in this project it is used to validate UI behavior, smoke coverage, and selected API-facing flows in test and stage environments.

The project is structured around a practical mix of:

- **smoke coverage** for key pages and navigation paths
- **UI validation tests** for the admin-side service builder
- **API smoke checks** for major admin, analytics, and chat views
- **limited end-to-end flows** for real user journeys
- **Page Object Model (POM)** abstractions for reuse and maintainability
- **local, Docker, and GitHub Actions execution**

---

## Quick Start

Use this repository in three ways:

- Local and Docker test execution: [Running tests guide](docs/running_tests.md)
- CI setup and configuration: [CI setup guide](docs/ci_setup.md)
- Current coverage and scope: [Coverage summary](docs/coverage.md)

CI runs type, lint and format checks on every pull request; tests against a stand are run locally or in Docker.

---

## Current project state

At the moment the repository includes:

- coverage split across **smoke**, **UI visibility/functionality**, **API smoke**, and **E2E flow** suites, with limited widget-related coverage through broader flows
- a strong current focus on the **Services** area in the admin application
- environment targeting for both **test** and **stage** deployments
- reusable page objects for admin navigation, chats, services, training, and widget interactions
- one CI workflow: `pr-checks.yml` (type, lint and format checks on pull requests)

For current counts and detailed suite breakdown, see [`docs/coverage.md`](docs/coverage.md).

---

## Repository structure

```text
.
├── docs/                       # Project notes and coverage documentation
├── page-objects/               # Page Object Model classes
│   ├── chats/
│   ├── login/
│   ├── menu/
│   ├── services/
│   ├── training/
│   └── widget/
├── tests/
│   ├── .setup/                 # Shared test setup helpers
│   ├── admin/                  # Auth, translation, and admin UI tests
│   ├── api/                    # API smoke checks
│   ├── e2e/                    # End-to-end flows
│   └── smoke/                  # Cross-area smoke tests
├── .github/workflows/          # CI workflows
├── docker-compose.yml
├── Dockerfile
├── playwright.config.ts
├── playwright.browsers.ts
├── playwright.seed.config.ts
└── package.json
```

---

## Configuration

### Environment selection

The Playwright UI configuration supports two environments:

- `test`
- `stage`

The default environment is resolved from `ENV`, with a fallback to `test` inside the config.

Base URLs live in `utils/env/urls.ts`. `playwright.config.ts` sets `baseURL` to `URLS.admin`.

### Projects in `playwright.config.ts`

The repository currently defines these Playwright projects:

- `AUTH`, which logs in and writes the stored session
- `<SUITE>-<BROWSER>`, the suite and browser in capitals: `SMOKE`, `TESTS`, `WIDGET`, or `FLOW`, and `CHROMIUM`, `FIREFOX`, or `WEBKIT` (e.g. `SMOKE-CHROMIUM`, `TESTS-WEBKIT`)

Suite projects depend on `AUTH`. `WIDGET` also depends on `TESTS`, and `FLOW` depends on `WIDGET`. `SEED` is defined in `playwright.seed.config.ts`, not in the main config.

---

## Tech stack

- **Playwright**
- **Node.js**
- **Docker / Docker Compose**
- **GitHub Actions**
- **Playwright HTML Reporter**

---

## Running tests

- [Running tests guide](docs/running_tests.md)

---

## Implementation

Implementation guidance for new tests:

- [Testing strategy](docs/testing_strategy.md) for scope and workflow
- [Running tests guide](docs/running_tests.md) for execution patterns

How implementation is done in this repository:

- Tests primarily follow the **Page Object Model**
- Shared setup logic lives under `tests/.setup/`
- Admin authentication state is stored under `tests/admin/.auth/`
- Translation-related setup exists under `tests/admin/.translation/`
- Main UI suite runs with **4 workers in CI** and **2 workers locally**. `WIDGET` and `FLOW` use 1 worker
- API Playwright config runs with **single-worker execution in CI**

Shared test infrastructure includes:

- environment URL resolution in `utils/env/urls.js`
- page landmark waits in `utils/waits/admin-page-ready.ts`
- deterministic service test data in `utils/test-data/service-data.js`
- paginated admin table helpers in `page-objects/common/paginated-data-table.js`
- service-specific helper utilities in `tests/admin/services/service-test-helpers.js`

---

## Playwright test agents

The Playwright planner, generator and healer agents are not committed: each developer generates them for the agent tool they use.

```bash
npx playwright init-agents --loop=claude -c playwright.seed.config.ts --project=SEED
```

`--loop` also takes `codex`, `copilot`, `opencode` and `vscode`. For Claude Code the command writes `.claude/agents/` and `.mcp.json`, both git-ignored. The `SEED` project lives in `playwright.seed.config.ts`, apart from the suite, and points the agents at `tests/.setup/logged-in-admin.seed.ts`, which opens the admin with the stored session.

`init-agents` writes the MCP configuration without the custom `--config` path, so add it to the server's `args` in `.mcp.json` by hand:

```json
"args": ["playwright", "run-test-mcp-server", "--config", "playwright.seed.config.ts"]
```

---

## Current limitations

- There is **no automated line/branch code coverage instrumentation** in the repository yet
- Coverage today is best understood as **functional test coverage by feature area**
- Some areas have only smoke-level coverage
- The service creation E2E flow is present but currently **skipped**
- Training functionality coverage is still relatively light compared to Services

---

## Related documentation

- [Coverage summary](docs/coverage.md)
- [Running tests guide](docs/running_tests.md)
- [CI setup guide](docs/ci_setup.md)
- [Testing strategy](docs/testing_strategy.md)
- [PR checks workflow](.github/workflows/pr-checks.yml)

---

## Maintainers

Maintained as part of the Bürokratt testing effort.
