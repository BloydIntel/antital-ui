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
