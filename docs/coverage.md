# Current test coverage

This document reflects the **current repository test coverage** based on the test files present in the project.

## Coverage summary

The repository currently contains:

- **about 94 active Playwright tests**, plus one skipped smoke test
- coverage centered on **functional and page-level validation**, not instrumented code coverage

Counts in this document are intentionally approximate and based on the current repository test files. They may drift slightly as tests are added, removed, or reorganized.

## Important note

This project does **not** currently generate line, statement, branch, or function coverage metrics.

That means the term **coverage** in this repository currently refers to:

- feature-area coverage
- page coverage
- workflow coverage
- smoke coverage
- selected API error coverage

It does **not** yet mean Istanbul/nyc-style source-code coverage percentages.

## Coverage breakdown by suite

| Area                    | Active tests | Notes                                                                                           |
| ----------------------- | -----------: | ----------------------------------------------------------------------------------------------- |
| Administration UI tests |     about 55 | Visibility and functionality for administration settings                                        |
| Conversation analysis   |      about 1 | One functional check of conversation analysis                                                   |
| Smoke tests             |     about 21 | Page-level checks for administration, analytics, conversations, and the landing page            |
| Widget tests            |     about 14 | Customer-widget prompts for working hours, an absent operator, an idle session, and a stuck bot |
| E2E flow tests          |      about 3 | Routed chat, an unavailable operator, and anonymous recording                                   |
| **Total**               | **about 94** | Approximate current active Playwright tests. One conversations smoke test is skipped.           |

## Detailed coverage by folder

### `tests/smoke/` — about 22 tests, one skipped

Current smoke coverage includes:

- **administration**: 13 tests
- **analytics**: 3 tests
- **conversations**: 5 tests, one of them skipped
- **landing page**: 1 test

Each smoke test opens a page, checks a landmark, and fails if a Ruuter call failed.

Purpose of this suite:

- validate that core application pages open successfully
- confirm major menus/pages remain reachable
- catch broad regressions quickly

## `tests/admin/administration/` — about 55 tests

Visibility and functionality coverage for:

- users
- chat analysis
- office opening hours
- session length
- SKM configuration
- conversation deletion
- anonymizer
- multi-domains

Chatbot settings, the welcome message, appearance, emergency notices, and feedback are covered by smoke only.

## `tests/admin/conversations/` — about 1 test

- conversation analysis

## `tests/widget/` — about 14 tests

- outside working hours
- the bot cannot answer
- an idle session
- an absent customer-service operator

## `tests/e2e/` — about 3 tests

- a routed chat carries messages both ways
- the widget offers no operator while the operator is unavailable
- anonymous recording anonymizes the customer message in the chat log

## Functional areas covered

### Strongest current coverage

- Administration settings, in visibility and functionality tests
- Smoke coverage across administration, analytics, conversations, and the landing page

### Moderate current coverage

- Widget prompts for working hours, an absent operator, an idle session, and a stuck bot
- Chat flows, including anonymous recording

### Light or incomplete coverage

- chatbot settings pages that only have smoke checks
- broader end-to-end flows that cross several areas
- workflow and config validation for GitHub Actions and Docker setup

## What is currently not covered by code coverage tooling

The repository does not currently expose percentages for:

- statement coverage
- branch coverage
- function coverage
- line coverage

To add that in the future, the project would need an instrumentation/reporting layer in addition to Playwright execution.

## Recommended interpretation

Today, the safest way to read repository coverage is:

- **broad smoke coverage** across administration, analytics, conversations, and the landing page
- **functional coverage** of administration settings and the widget
- **a small set of chat end-to-end flows**

## Suggested next coverage improvements

1. Add real source-code coverage instrumentation if percentage-based coverage is needed.
2. Add functionality tests for the chatbot settings pages that only have smoke checks.
3. Add broader flows that combine chats, administration settings, and the widget.
