# CI Setup

Every pull request runs `.github/workflows/pr-checks.yml`. It does not run the tests against a stand, it only checks the code:

- `npx tsc --noEmit` — type check
- `npx eslint . --max-warnings 0` — lint
- `npm run format:check` — Prettier on every file not listed in `.prettierignore` or `.gitignore`

A new push to the same pull request cancels the run still in progress. The workflow token can only read the repository.

Node.js comes from `.nvmrc`. No secrets, variables or labels are needed.

## Running the same checks locally

```bash
npx tsc --noEmit
npm run lint:check
npm run format:check
```

`npm run format` fixes the formatting.
