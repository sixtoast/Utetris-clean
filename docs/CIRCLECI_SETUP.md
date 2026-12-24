# CircleCI setup for UTetris

**Status:** CircleCI is connected to the private UTetris repository. Bootstrap and simulation-branch test jobs have completed successfully on the Free plan.

## Purpose

CircleCI is the proposed no-cost replacement for the exhausted GitHub-hosted Actions runner allowance. This pipeline runs the repository's existing `npm test` command using Node.js 22.16.0 on CircleCI's small Docker resource class.

The repository remains private. This configuration does not deploy the application, access secrets, or change the application architecture.

## Configuration

- File: `.circleci/config.yml`
- Job: `test`
- Runtime: `cimg/node:22.16.0`
- Resource class: `small`
- Commands: `npm install --no-audit --no-fund`, `npm test`, and `npm run build`
- Branches: `main`, `engine/*`, `web/*`, `test/*`, `feat/*`, and the CircleCI bootstrap branch
- The pipeline installs the pinned Vite development dependency, runs the full `npm test` suite (simulation core plus web input, profile, progress and replay-capture tests), and builds the browser client. A committed npm lockfile is still outstanding; transitive dependency reproducibility must be addressed before release.

## One-time account setup

1. Sign in to CircleCI using the GitHub account that owns `sixtoast/UTetris`.
2. Select the Free plan. Do not start a trial, select a paid plan, add a paid credit package, or enable automatic paid overages.
3. Create the CircleCI GitHub connection and install/authorise the CircleCI GitHub App for **only** `sixtoast/UTetris`, not every repository.
4. Create the UTetris project/pipeline and choose the committed `.circleci/config.yml` from branch `ci/circleci-bootstrap`.
5. Use the default GitHub App trigger. Do not add scheduled triggers or extra workflows.
6. Confirm the organisation remains on the Free plan and inspect the available credit balance before running repeated builds.

CircleCI's current public pricing/help pages describe 30,000 free credits per month for personal/private projects; when those credits reach zero, private builds stop until the monthly refill unless the account is upgraded. The public pricing page also expresses the Free allowance as up to 6,000 build minutes on a small Docker resource. Actual consumption depends on usage and CircleCI's current rates. UTetris must remain on the Free plan; no paid usage is authorised.

## Validation and merge gate

A successful CircleCI run must show:
- checkout completed;
- Node reports v22.16.0;
- `npm test` completed successfully; and
- the CircleCI job is green for the exact commit being tested.

A green pipeline on this bootstrap branch validates only this branch's checkout. The configuration is merged. PR #22 (deterministic queue) and PR #25 (canonical simulation) were merged only after their exact commits passed the complete `npm test` job. PR #23 was closed as superseded; its work is preserved in the clean PR #25 branch.

## Operational cautions

- The existing GitHub Actions workflow is retained for now; do not delete it or change repository Actions settings until CircleCI has completed a verified run.
- Do not push repeatedly just to probe runner availability. Each push can consume credits and create notifications.
- If CircleCI asks for billing details or offers a paid upgrade, stop and do not proceed.
- CircleCI is connected and running through the repository's GitHub integration. Keep the project on the Free plan, monitor the monthly credit balance, and do not enable paid overages or upgrades.


## Verified CI milestones — 2026-12-20

- Bootstrap pipeline: successful status on commit `1313cbcdb8b1cca3b59bd2d9acf45b8680100843`.
- Deterministic queue branch: successful full `npm test` on commit `cd126ca6a1e6bdd44b0054a0873d34d218d555db`.
- Canonical simulation: successful full `npm test` on corrected commit `d52cf9eba68acb924feed1e7d9bf6ba4b91c3a5a`.
- The CircleCI job uses Node.js 22.16.0 and the small Docker resource class. It installs the declared tooling, runs the full `npm test` suite and builds the browser client. A green status confirms those configured steps completed successfully for the recorded commit.
