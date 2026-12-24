# CI provider evaluation — Vercel CI

**Evaluation date:** 2026-12-20  
**Repository:** `sixtoast/UTetris` (private GitHub repository)  
**Current constraint:** GitHub Actions hosted-runner allowance is exhausted; the owner has no local computer or self-hosted runner.  
**Budget:** R0. No paid plan, usage overage, sandbox or third-party service may be enabled without explicit approval.

## Recommendation

Use **Vercel CI as the preferred candidate to replace GitHub Actions**, subject to setup and usage verification. This is distinct from Vercel Git deployments: Vercel CI runs tests and other repository tasks, while Vercel Git deployments build and publish a website.

Vercel CI is currently in public beta. Current Vercel documentation states that it:
- supports public and private GitHub repositories;
- does not require a linked Vercel deployment project;
- starts runs from Git pushes;
- reports CI checks back to GitHub, where branch protection can require them;
- uses Turborepo's task graph and currently supports Linux execution;
- requires Turborepo 2.11.7 or later and Vercel CLI 64.3.1 or later.

## Current account and usage facts

The connected Vercel account context reports the `sixtoast` team on the **Hobby** plan. Vercel's published CI pricing lists **200 CPU-minutes per month included** for Hobby. This is CPU time, not wall-clock time: a task allocated two CPUs for five minutes consumes ten CPU-minutes. The Hobby plan itself is free.

No UTetris Vercel project is currently linked. This is not a blocker for Vercel CI because projectless repository CI is supported.

Do not assume any usage beyond the included 200 CPU-minutes is free. Monitor the allowance and stop CI runs before the included budget is exhausted; verify the account's billing behaviour before enabling any paid overage or plan upgrade. No plan change or paid usage is authorised.

## Setup requirements

1. Install/authorise the Vercel GitHub App for the private `sixtoast/UTetris` repository and connect the GitHub account to Vercel.
2. Add Turborepo 2.11.7+ and a root `turbo.json` task graph. Tag the intended checks with `"ci"`.
3. From a clone with write/admin access, run `vercel ci enable` (or `vercel ci enable --remote origin --scope sixtoast1`).
4. Verify the first push creates a Vercel CI invocation and that the expected test task runs on Linux.
5. Confirm the GitHub status is visible. Only then make the Vercel CI check required for merges.
6. Track CPU-minute use and keep the monthly run plan within the Hobby allowance.

## Current blocker to activation

The owner has no computer available, and this assistant's connected Vercel tools can inspect the team and CI runs but do not expose the repository-enable operation. The documented enable step requires the Vercel CLI in a repository clone. No paid Vercel Sandbox/desktop will be created to work around this. Therefore Vercel CI is **evaluated and recommended, but not enabled**.

Do not claim that CI is running until a real Vercel invocation appears for a UTetris commit. Continue to mark all tests not executed unless actual test logs prove otherwise.

## Repository-specific preparation

The current root package uses Node.js 22 and the built-in Node test runner, with no runtime dependencies. The existing command is `npm test`. A small Turborepo configuration can wrap this command as a tagged CI task without changing the simulation architecture. Add the dependency/configuration only as a focused PR, and do not merge until the package-manager installation and first Vercel CI invocation have been verified.

## Deployment is separate

Vercel Git integration can later provide preview deployments and production deployment from `main`. Do not create a project or deploy the current documentation/core-only repository yet. At the web-app stage, verify the private-repository/Hobby author restrictions, deployment protection, build settings, usage limits and cost before connecting or deploying.

## Official references

- Vercel CI overview and prerequisites: https://vercel.com/docs/ci
- Vercel CI pricing: https://vercel.com/docs/ci/pricing
- Vercel CI no-project setup: https://vercel.com/changelog/vercel-ci-no-longer-requires-a-linked-vercel-project
- Hobby plan: https://vercel.com/docs/plans/hobby
- Vercel Git/private repository rules: https://vercel.com/docs/git
