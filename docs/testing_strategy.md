# Testing Strategy

This document explains how to choose test scope and how tasks should move from definition to CI validation.

## Test layers in this repository

- `smoke` (`*.smoke.ts`)
  - Broad health checks for key areas.
  - Fast confidence that core pages and flows are reachable.
  - Each smoke test also fails when a Ruuter call fails.

- `tests` (`*.test.ts`)
  - Deeper UI functionality and visibility checks.
  - Main layer for administration, conversations, and widget behavior.

- `e2e` (`*.flow.ts`)
  - Cross-step user journeys.
  - Limited scope today; use for high-value critical paths.

## What to run for a task

- Small UI copy/layout change:
  - related `tests` path + relevant `smoke`

- Administration logic/behavior change:
  - related `tests/admin/administration/...` + `smoke`

- Integration-sensitive change:
  - `smoke` + targeted `tests`

- Release confidence pass:
  - smoke-focused broad run (and additional targeted suites as needed)

## Task workflow (recommended)

1. Define task and acceptance criteria in issue/task.
2. Decide validation scope (project, folder, file or `--grep`).
3. Run targeted tests locally (or in Docker) first.
4. Open a pull request; the PR checks run type, lint and format checks.
5. If anything fails, fix and push again; if everything passes, proceed to review/merge flow.

## Definition of Done (testing)

- Relevant targeted tests pass locally (or equivalent Docker run).
- PR checks pass.
- No unexpected regressions in smoke checks for touched area.
- The PR states which tests were run and on which stand.

## Failure triage order

1. Check selector/path/project mismatch (`No tests found` type issues).
2. Verify environment (`ENV=test|stage`) and data assumptions.
3. Verify auth/setup state for UI projects.
4. Check if failure is product bug vs flaky selector/timing.
5. Rerun with narrowed scope to isolate root cause.

## Related docs

- Running commands: `docs/running_tests.md`
- Pull request checks: `docs/ci_setup.md`
- Coverage scope and current depth: `docs/coverage.md`

## General workflow (subject to change)

<img width="1793" height="709" alt="image" src="https://github.com/user-attachments/assets/210fae6d-5dd3-4cf1-a0d0-df5bd070d184" />
