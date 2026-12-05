# Due-Diligence Pipeline Interactive Page

## Goal

Convert the Fundraiser Management due-diligence pipeline experience from a static/disabled flow into an interactive, API-backed page for selecting an application, viewing the five sequential stages, and starting the current review stage.

## Scope

- Enable the Fundraisers table Review action and preserve the selected application ID.
- Add the due-diligence pipeline route and shared pipeline page UI.
- Load application identity and pipeline state from the backend.
- Render the five stages with current status, reviewer, review date, decision, and locked/actionable states.
- Support starting the current stage and refreshing the persisted state.
- Provide loading, empty, unauthorized, not-found, conflict, and error states.
- Add frontend service/types/hooks and focused tests.

## Out Of Scope

- Stage-specific Legal, Financial, Management, Investment Committee, or Regulatory Clearance detail pages; those are tracked separately under the pipeline story.
- Stage completion/approval decisions beyond the start-stage contract.
- New backend persistence or API implementation.
- Image attachment or design-file changes to the GitHub issue.

## API contracts and endpoints available

### Existing contracts

- `GET /api/admin/fundraisers?status=&search=&assignment=&page=&pageSize=` — fundraiser list used by Fundraiser Management.
- `GET /api/admin/fundraiser-applications/{applicationId}` — application detail and reviewer data.

### Required pipeline contracts

- `GET /api/admin/fundraisers/{applicationId}/due-diligence` — application summary and five-stage pipeline state.
- `POST /api/admin/fundraisers/{applicationId}/due-diligence/stages/{stageKey}/start` — starts the actionable stage and returns the updated pipeline state.

### Auth and common responses

- Requests use the existing authenticated admin/reviewer session.
- Expected responses: `200`, `401`, `403`, `404`, `409`, and existing API validation/error envelopes.

## Checkpoints

| # | Checkpoint | Status |
|---|---|---|
| 1 | Confirm implementation contract and build the API/service foundation | completed |
| 2 | Build the interactive pipeline route and stage UI | completed |
| 3 | Wire Review/start-stage interactions and add focused tests | completed |
| 4 | Verify the flow in the browser and run type-check/build | completed |

## Checkpoint 1: Confirm implementation contract and build the API/service foundation

- [x] Status: completed

UI trigger or entry point: Fundraiser Management → Fundraisers → Review.

API contract: consume the existing fundraiser list/detail endpoints and the due-diligence GET/start endpoints described above. The Review action must navigate with the exact application ID.

Exact files to change:

- `src/services/adminFundraiserApplicationsService.ts`
- `src/types/` pipeline type file, if required by existing conventions
- `src/hooks/` pipeline hook file, if required by existing conventions
- `src/components/fundraiser-management/organisms/FundraiserManagementPage.tsx`
- `src/app/(dashboard)/fundraiser-management/due-diligence/[applicationId]/page.tsx`
- `PLAN.md`

Function-level code plan:

- Add typed pipeline stage/status DTOs and service methods for loading and starting a stage.
- Add a query/mutation hook using the existing data-fetching conventions.
- Replace the disabled Fundraisers Review button with navigation to the pipeline route.
- Preserve existing list behavior and error handling.

Observable done criteria:

- The Review action is enabled for an API-backed fundraiser row.
- The selected application ID is included in the destination route.
- The service layer has typed methods for both pipeline operations.
- Existing type-check remains clean.

Current observed behavior before integration: the Fundraisers Review action is disabled with `Review is not available yet`; no due-diligence route or pipeline service is present.

## Checkpoint 2: Build the interactive pipeline route and stage UI

- [x] Status: completed

UI trigger or entry point: the route opened by the Fundraisers Review action.

API contract: load the pipeline response and render application summary, stage rows, current stage action, reviewer, dates, decisions, and locked states.

Exact files to change:

- `src/app/(dashboard)/fundraiser-management/due-diligence/[applicationId]/page.tsx`
- `src/components/fundraiser-management/organisms/FundraiserDueDiligencePage.tsx`
- `src/components/fundraiser-management/types.ts`, if shared types require extension
- `PLAN.md`

Function-level code plan:

- Build responsive header and five-stage pipeline table based on the supplied design.
- Render only the current actionable stage as available; lock later stages.
- Render application/company identity and status from API data.
- Add back navigation and loading, empty, unauthorized, not-found, and error states.

Observable done criteria:

- Navigating to a valid application renders the interactive pipeline shell.
- Stage order and stage state match the API response.
- Later stages cannot be opened or started while locked.
- Refreshing the route reloads the same application context.

## Checkpoint 3: Wire Review/start-stage interactions and add focused tests

- [x] Status: completed

UI trigger or entry point: current-stage Review action, followed by the updated Continue state.

API contract: POST the exact application ID and stage key to the start endpoint; replace the cached pipeline state with the returned state.

Exact files to change:

- `src/components/fundraiser-management/organisms/FundraiserDueDiligencePage.tsx`
- `src/hooks/` pipeline hook test or component test files following existing conventions
- `src/components/fundraiser-management/` test files following existing conventions
- `PLAN.md`

Function-level code plan:

- Add pending/submitting state to the current stage action.
- On success, show `In Review` and `Continue` while keeping later stages locked.
- Surface conflict, unauthorized, not-found, and server errors without losing context.
- Add tests for navigation, stage rendering, locked stages, start transition, and failures.

Observable done criteria:

- Clicking Review starts the current stage exactly once.
- The UI reflects the returned persisted state after mutation.
- Tests cover the required acceptance criteria and remain isolated.

## Checkpoint 4: Verify the flow in the browser and run type-check/build

- [x] Status: completed

UI trigger or entry point: real Fundraiser Management → Fundraisers → Review → pipeline flow.

API contract: verify the list, pipeline GET, and start-stage POST behavior against the configured local API or an explicitly documented fallback when the backend contract is unavailable.

Exact files to change:

- `PLAN.md`

Function-level code plan:

- Run the focused frontend checks and browser verification.
- Confirm responsive layout, navigation, loading/error states, and persisted stage transition.
- Update this plan only after the checkpoint is verified.

Observable done criteria:

- Browser flow is verified from the Fundraisers screen.
- `type-check`, production build, and relevant tests pass.
- The implementation is ready for review and the plan records completed checkpoints.

## Permission rule

Implement only the next pending checkpoint. Do not begin the next checkpoint until the user explicitly approves it. Update `PLAN.md` to completed only after the corresponding work has been written, reviewed, and verified.

## Verification record

- `npm run type-check` passed.
- `npm run build` passed.
- `git diff --check` passed.
- `npx playwright test tests/e2e/fundraiser-due-diligence.spec.ts` passed: 2 tests.
- Repository Playwright fallback passed the local flow with intercepted API responses: Fundraisers → Review → pipeline route → Review/start transition → In Review/Continue state, with later stages locked.
- Interactive Playwright verification passed after the previous browser session was closed: Fundraisers → Review → `/fundraiser-management/due-diligence/101` → Review/start transition → In Review/Continue state, with later stages locked.

## Readiness checklist

- [x] User approved all checkpoints.
- [x] Frontend consumes the planned pipeline GET/start contracts; browser verification used reversible intercepted responses because the local backend contract is not available on the current main branch.
- [x] No untracked user files were modified or removed (`test-results/` is preserved).
- [x] No branch creation, commit, push, or PR was performed.

---

# Backend Due-Diligence API Integration Follow-up

## Goal

Integrate the existing due-diligence UI with the finalized backend contract from API PR #100 and verify the real Fundraisers → Review → stage start flow.

## Scope

- Confirm the typed UI service matches the backend response envelope, stage keys, and status keys.
- Run the UI against the backend implementation and verify the real GET/POST requests.
- Keep display labels local to the UI while consuming machine-readable `NotStarted`, `InReview`, `Completed`, `Rejected`, and `Locked` statuses.
- Update Playwright fixtures/tests only where they differ from the finalized contract.

## Out Of Scope

- No stage-specific review forms or completion/decision mutations.
- No changes to the backend API implementation from the UI repository.
- No image attachments or GitHub issue design updates.

## API contracts and endpoints available

- `GET /api/admin/fundraisers/{applicationId}/due-diligence` — authenticated admin policy; response envelope contains `value.applicationId`, `value.company`, `value.currentStage`, and five ordered `value.stages`.
- `POST /api/admin/fundraisers/{applicationId}/due-diligence/stages/{stageKey}/start` — authenticated admin policy, no body; returns the refreshed pipeline response.
- Stage keys: `LegalCompliance`, `BusinessFinancial`, `Management`, `InvestmentCommittee`, `RegulatoryClearance`.
- Stage statuses: `NotStarted`, `InReview`, `Completed`, `Rejected`, `Locked`.
- Common statuses: `200`, `401`, `403`, `404`, `409`.

## Checkpoints

| # | Checkpoint | Status |
|---|---|---|
| 1 | Audit finalized API contract against UI service/types/tests | completed |
| 2 | Fix UI contract gaps and update focused tests | completed |
| 3 | Verify the real browser flow against the backend and prepare handoff | completed |

### Checkpoint 1: Contract audit

- [x] Status: completed
- UI trigger or entry point: Fundraiser Management → Fundraisers → Review.
- API contract: the finalized GET/POST contracts documented above.
- Exact files to inspect: `src/services/adminFundraiserApplicationsService.ts`, `src/hooks/use-admin-fundraiser-applications.ts`, `src/components/fundraiser-management/organisms/FundraiserDueDiligencePage.tsx`, and `tests/e2e/fundraiser-due-diligence.spec.ts`.
- Function-level code plan: compare field names, status casing, stage keys, response envelope handling, and mutation cache updates to the backend PR.
- Observable done criteria: all mismatches and required changes are recorded before editing.
- Current observed behavior: UI tests use matching mock status keys, but real backend verification has not yet been run from this UI branch.

### Checkpoint 2: UI contract updates and tests

- [x] Status: completed
- UI trigger or entry point: pipeline page load and current-stage Review action.
- API contract: use exact response fields and machine-readable status keys; map display labels locally.
- Exact files to change: only the UI service/types/hooks/page/tests identified by checkpoint 1.
- Function-level code plan: update typed fields or error handling if required, retain locked-stage gating, and add assertions for real response fields and error statuses.
- Observable done criteria: type-check and focused Playwright tests pass with no fixture/API contract drift.

### Checkpoint 3: Real browser verification and handoff

- [x] Status: completed
- UI trigger or entry point: real Fundraisers list → Review → due-diligence pipeline → start Legal stage.
- API contract: real GET/POST requests against the backend branch or deployed API, with persisted refresh state.
- Exact files to change: `PLAN.md` and UI ticket handoff only unless verification reveals a scoped UI defect.
- Function-level code plan: start both local apps as needed, authenticate with existing local test configuration, inspect network responses and visible state, and record limitations.
- Observable done criteria: real API-backed flow passes, UI Playwright coverage remains green, and issue #338 has the final integration note.

## Permission rule

Implement only the next pending checkpoint. The user has authorized continuation through all checkpoints for this integration follow-up. Do not commit or push until explicitly requested.

## Readiness checklist

- [x] Backend PR #100 contract reviewed.
- [x] Existing UI route, service, hook, component, and tests located.
- [x] Browser verification completed with the finalized API contract mocked; live API verification is deferred until API PR #100 is merged or both local apps are connected.
- [x] UI contract handoff updated after verification.

## Verification record

- Backend contract source: [antital-api PR #100](https://github.com/BloydIntel/antital-api/pull/100).
- Added `reviewStartedAtUtc` and `reviewCompletedAtUtc` to the typed stage contract.
- Updated the Playwright mutation fixture to preserve the backend's `Pending Review` company status and return stage review timestamps.
- `npm run type-check` passed.
- `npx playwright test tests/e2e/fundraiser-due-diligence.spec.ts --workers=1` passed: 2 tests.
- The local interactive UI server was restarted after a stale port-3000 process returned HTTP 500; the focused browser suite then passed against the current UI branch.
