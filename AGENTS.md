# Antital UI Development Rules

These project instructions are copied from `.cursor/rules` and apply whenever Codex works in this repository.

## Branch Naming

Before creating a branch, ask the user for the short title. Do not invent the slug.

- Bug fixes: `bugs/<title-they-give>`
- Feature work: `feature/<title-they-give>`

## Planning Strategy

For multi-step work, create `PLAN.md` at the repository root before coding and keep one active plan per thread.

Required `PLAN.md` sections:

1. `## Goal`
2. `## Scope`
3. `## Out Of Scope`
4. `## API contracts and endpoints available`
5. `## Checkpoints` table
6. `## Permission rule`

The checkpoints table must use this format:

```md
| # | Checkpoint | Status |
|---|---|---|
| 1 | ... | pending |
```

Allowed status values are `pending` and `completed`.

For UI/API integration planning:

1. Start from the UI flow/action, not backend internals.
2. Validate the flow in a browser when helpful and record the current pre-integration baseline.
3. Document exact endpoint contracts, including auth, request payload, response envelope, and common statuses, before coding.
4. Include a modularization strategy when multiple variants exist.
5. Explicitly mark unsupported work as skipped with its current fallback behavior.

Each checkpoint must include:

- A status line directly under its heading: `- [ ] Status: pending` or `- [x] Status: completed`.
- UI trigger or entry point.
- API contract needed: method, route, auth, payload, response.
- Exact files to change.
- Function-level code plan.
- Observable done criteria.
- Current observed behavior before integration when relevant.

Keep both the status table and per-checkpoint checkbox status. Include a readiness checklist with explicit blockers and decisions.

## Execution Rules

1. Implement only the next pending checkpoint.
2. Do not implement multiple checkpoints without approval.
3. When a checkpoint is done, update its `PLAN.md` status to `completed`.
4. Stop and request explicit permission before the next checkpoint.
5. If scope changes, update `PLAN.md` first, then continue.

Skip `PLAN.md` only for a trivial single-edit task.

## UI Structure

- Feature UI lives under `src/components/<feature>/` with `atoms/`, `molecules/`, and `organisms/` as appropriate.
- Shared shadcn/Radix primitives belong in `src/components/ui/` as the cross-app base layer.
- Routes under `src/app/` should primarily compose organisms or thin page-level wrappers.
- Atoms are the smallest pieces and must not import feature molecules or organisms.
- Molecules may use atoms, `ui/`, and shared libraries, but not feature organisms.
- Organisms may use molecules, atoms, and `ui/`.
- Do not invert these dependencies.
- Flag new large UI trees under `src/app/**` or loose `src/components/*.tsx` when they belong in feature component layers.
- Avoid tight cross-feature coupling unless a dependency is clearly shared.
- Match the naming convention already used in the target folder.

## GitHub Operations

Use `gh` for all GitHub operations, including issues, pull requests, and CI checks.

## Antital Board and Ticket Rules

- Use the `Antital` project board in `BloydIntel/antital-ui` for Antital product tickets unless the user explicitly requests another board.
- Backend implementation tickets belong in `BloydIntel/antital-ui`; the API repository is for implementation pull requests, not the product board ticket.
- When creating a ticket, add it to the Antital project, set the appropriate issue type, labels, status, assignee, and parent epic/relationship before handoff.
- For user stories and feature work, set the issue type to `Feature` unless the user specifies another type.
- Assign the exact requested developer; do not silently substitute another assignee.
- If a ticket is accidentally placed on the API project board, remove it there and add it to the Antital UI board.
- Link implementation PRs to their product tickets through GitHub's Development relationship. For cross-repository work, use `Closes BloydIntel/antital-ui#<issue-number>` in the PR body so GitHub links the PR and closes the ticket only after merge.
- Do not close a ticket manually while its PR is open or awaiting merge. Keep it open until the PR is merged unless the user explicitly directs otherwise.
- After backend work is finalized, update the related FE ticket with the exact endpoint, request, response, error, and integration details before handing it to the FE developer.
- Preserve the user's explicit scope exclusions and do not create tickets for excluded P0/P1/P2 items.
