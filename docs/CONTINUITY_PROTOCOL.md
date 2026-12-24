# UTetris Continuity Protocol

## Purpose

Prevent project knowledge, decisions, research, unfinished work and media assets from being lost when a conversation reaches its context limit, is restarted or becomes unavailable.

## Source of truth

1. **GitHub repository:** canonical record of project documents, code, decisions, assets and history.
2. **Project state and task records:** canonical summary of current status and next actions.
3. **Media asset register:** canonical index of media files, source projects, attribution, licences, checksums and preservation status.
4. **Conversation:** working interface only. A conversation summary is not authoritative if it conflicts with the repository.

## Start-of-session procedure

1. Inspect the live GitHub PR, working branch and latest commit.
2. Read `docs/PROJECT_STATE.md`.
3. Read `docs/TASKS.md`.
4. Read the newest entry in `docs/SESSION_LOG.md`.
5. Read detailed specifications relevant to the active task.
6. Read `docs/MEDIA_ASSET_REGISTER.md` before media/design changes.
7. Confirm that any referenced research job has a real identifier and retrievable output before treating it as active or complete.

## During-session procedure

- Work against a named task ID.
- Separate facts, assumptions, hypotheses, recommendations and accepted decisions.
- Attach source URLs, dates, exact versions and test evidence to research findings.
- Save substantial work incrementally; do not wait for context pressure. When no local runtime or hosted CI is available, push documentation/code checkpoints in small coherent commits and label all unexecuted tests explicitly.
- Update affected task and state records whenever status changes.
- Use small, coherent commits with descriptive messages.
- Preserve the working branch and existing PR unless a deliberate change is agreed.
- Never merge a PR, spend money, enable paid services or create paid infrastructure without explicit owner approval.
- Never overwrite an original media asset. Create a new derivative/version and preserve the source project.
- Before any media deletion, rename, migration or cleanup, inventory paths, update references, verify a recoverable copy and obtain owner approval.
- Record creator, source URL, licence/permission, attribution, format, dimensions/duration and SHA-256 checksum for each important media asset.
- Do not rely on a third-party URL as the only copy of an asset where an authorised local/source copy can be preserved.
- Do not copy protected Tetris/TETR.IO/Jstris branding, art, screenshots, sounds or music without documented permission.

## Decision control

Use Architecture Decision Records in `docs/DECISIONS/` for material decisions. Each ADR should include:
- status (Proposed, Accepted, Superseded or Rejected);
- context and constraints;
- decision;
- alternatives considered;
- evidence and consequences;
- validation/rollback plan.

Research does not automatically constitute a decision. A recommendation remains Proposed until accepted and/or validated as defined by its decision gate.

## End-of-session / context handover

Before ending a substantial session:
1. Save all durable work to GitHub.
2. Update `PROJECT_STATE.md` with current phase, active task, blockers and next steps.
3. Update `TASKS.md` with status and acceptance evidence.
4. Add a dated `SESSION_LOG.md` entry.
5. Record the exact repository, branch, commit SHA and PR URL.
6. Verify media inventory has not lost or renamed any existing files; update `MEDIA_ASSET_REGISTER.md` if assets changed.
7. List uncommitted or unsaved work explicitly; the preferred amount is zero.
8. Give the user a concise handover with the next exact action.

## Recovery after context loss

Do not reconstruct project history from memory if GitHub can be inspected. Re-read the source-of-truth files and compare the live branch head. If a previous statement cannot be verified, mark it Unknown and investigate instead of repeating it as fact.

## Commit and branch discipline

- The active branch and PR must be read from live GitHub state at each session; never assume a branch or PR from this document remains current.
- Start each new milestone from the latest verified `main` SHA.
- Keep branches short-lived; merge coherent, reviewed milestones rather than allowing large amounts of work to accumulate.
- After squash merges, historical topic branches may appear divergent from `main`. Check PR merged status and compare file content before treating them as lost work.
- Never force-push or rewrite history as a routine recovery method. Never delete historical branches as routine cleanup.
- Never claim tests passed without an actual execution result. If hosted CI is exhausted and the owner has no computer for local tests/self-hosting, clearly mark tests as not run and continue only with work that can be responsibly reviewed without execution. Do not make the repository public or incur charges merely to restore CI.
- Use exact commit SHAs in handovers; branch names alone are insufficient.
- If work must move to another branch, record why, from which SHA, and how it relates to the open PR.

## Session checkpoint format

Every handover should contain:
- Date/time and task ID.
- Repository, branch, commit SHA and PR.
- Completed work and links.
- Current decisions and their status.
- Open questions/blockers.
- Next action and acceptance criteria.
- Media preservation/inventory status.
- Confirmation of whether all work is committed.


## CI outage / no local computer fallback

When hosted GitHub Actions minutes are exhausted and the owner cannot run a local environment:
1. Keep the repository private; public visibility is not a CI workaround to apply without a separate explicit decision.
2. Do not require the owner to install Node, run commands, or host a self-hosted runner.
3. Keep GitHub as the canonical source of truth and save each coherent unit as a pushed commit.
4. Perform source review, fixture/schema inspection and static checks where possible, but label them accurately; they do not replace execution.
5. Do not merge runtime-sensitive changes solely to keep a branch small. Prepare focused milestones and clearly record their unexecuted test status.
6. Reassess hosted CI when the allowance resets or if a suitable free hosted option is approved without exposing the repository or creating charges.
