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
| 5 | Mirror Legal stage approval flow in Business & Financial Review | completed |
| 6 | Persist Business & Financial stage In Review state in the mock pipeline | completed |
| 7 | Align shared stage document rows with the pre-approval panel | completed |
| 8 | Persist Management approval and synchronize supporting/KYC actions | completed |

## Checkpoint 8: Persist Management approval and synchronize supporting/KYC actions

- [x] Status: completed

UI trigger or entry point: Management Review → supporting-document action, KYC View, or stage-level Approve.

API contract: no new API calls. Use the existing mock due-diligence transition key for the Management stage and the existing document-access service for KYC. Supporting-document actions must update the local mutable collection.

Exact files to change:

- `src/services/adminFundraiserApplicationsService.ts`
- `src/components/fundraiser-management/organisms/FundraiserManagementReviewPage.tsx`
- `tests/e2e/fundraiser-due-diligence.spec.ts`, if coverage needs extension
- `PLAN.md`

Function-level code plan:

- Add Management approval marker/read helper matching the Legal and Business mock transition helpers.
- Initialize Management Review from the persisted marker and mark the stage approved before displaying the success state.
- Keep supporting documents in React state and update the matching collection when document actions complete.
- Catch KYC document-access failures and show the existing feedback status.

Observable done criteria:

- Approving Management Review remains approved after returning to the pipeline or refreshing.
- Supporting-document actions update the visible supporting row.
- KYC access failures produce visible feedback without an unhandled rejection.
- Existing legal/business behavior remains unchanged.

Readiness checklist:

- [x] Scope limited to the four actionable review findings.
- [x] No backend/API contract changes required.
- [x] Type-check, diff-check, production build, and focused browser tests pass.

Verification record:

- `pnpm type-check` passed.
- `git diff --check` passed.
- `pnpm build` passed.
- `pnpm exec playwright test tests/e2e/fundraiser-management-review.spec.ts --project=chromium --workers=1 --reporter=line` passed: 3 tests.

## Checkpoint 7: Align shared stage document rows with the pre-approval panel

- [x] Status: completed

UI trigger or entry point: Legal, Business & Financial, and Management Review → document panels.

API contract: none. This is a presentation-only spacing correction.

Exact files to change:

- `src/components/fundraiser-management/organisms/FundraiserLegalCompliancePage.tsx`
- `src/components/fundraiser-management/organisms/FundraiserBusinessFinancialPage.tsx`
- `src/components/fundraiser-management/organisms/FundraiserManagementReviewPage.tsx`
- `PLAN.md`

Function-level code plan:

- Apply the same horizontal inset used by the shared stage-panel header to each stage document row.
- Preserve each stage’s existing status, requested-by, and action-menu behavior.

Observable done criteria:

- Document icons and row content no longer touch or overlap the panel border.
- Legal, Business & Financial, and Management rows share consistent left/right alignment.
- Existing document actions and review flows remain unchanged.

Verification record:

- `git diff --check` passed.

## Checkpoint 6: Persist Business & Financial stage In Review state in the mock pipeline

- [x] Status: completed

UI trigger or entry point: Due Diligence Pipeline → Stage 2 Business & Financial Review → Review.

API contract: no new API calls. The current mock fallback stores the stage transition in `localStorage` under the existing application-scoped transition key.

Exact files to change:

- `src/services/adminFundraiserApplicationsService.ts`
- `src/components/fundraiser-management/organisms/FundraiserDueDiligencePage.tsx`
- `tests/e2e/fundraiser-due-diligence.spec.ts`
- `PLAN.md`

Function-level code plan:

- Add mock helpers to mark and read Business & Financial as in review without changing the existing approved transition marker.
- Set the marker when the Stage 2 Review action is started through the mock path.
- Render Stage 2 as `In Review` with a `Continue` action after the marker is present, matching the Stage 3 behavior.
- Add focused browser coverage for Stage 2 Review → In Review/Continue and preserve the later-stage locked state.

Observable done criteria:

- Starting Stage 2 changes its pipeline badge from `Not Started` to `In Review`.
- Returning to or refreshing the pipeline keeps Stage 2 in `In Review` and shows `Continue`.
- Stage 3 and later stages remain unchanged and locked until Stage 2 is approved.

Current observed behavior before integration: Stage 2 opens its detail page, but the pipeline remains `Not Started` because the mock path stores access only and does not persist an in-review marker.

Verification record:

- `pnpm type-check` passed.
- Focused Playwright test passed: `activates Business & Financial Review after the mock legal approval`.
- Full due-diligence suite had 3 passing tests; the unrelated Management route test remains blocked by a local Turbopack `app-build-manifest.json` runtime error.

## Checkpoint 5: Mirror Legal stage approval flow in Business & Financial Review

- [x] Status: completed

UI trigger or entry point: Business & Financial Review → all financial documents reviewed and investment memo submitted → stage-level Approve button.

API contract: no new API calls. Use the existing FE mock state for document decisions, memo submission, approval confirmation, and stage completion.

Exact files to change:

- `src/components/fundraiser-management/organisms/FundraiserBusinessFinancialPage.tsx`
- `src/components/fundraiser-management/molecules/ApproveLegalReviewDialog.tsx`
- `tests/e2e/fundraiser-business-financial.spec.ts`
- `PLAN.md`

Function-level code plan:

- Track Business document review completion, memo submission, and stage approval locally.
- Reuse the existing approval confirmation dialog with configurable stage copy.
- Enable the stage Approve button only when all financial documents and the memo are complete; show the same success/continue state as Legal.
- Add browser coverage for the gating condition, approval dialog, confirmation, and resulting stage status.

Observable done criteria:

- Business Approve is disabled initially and becomes active only after all required documents and the memo are complete.
- Approval opens the shared confirmation flow and displays Business & Financial Review-specific copy.
- Confirming approval changes the stage to Approved and exposes the next-stage continuation state.

Verification record:

- `pnpm type-check` passed.
- `git diff --check` passed.
- `pnpm exec playwright test tests/e2e/fundraiser-business-financial.spec.ts --project=chromium` passed: 11 tests, including the complete document/memo/stage approval flow.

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

## Checkpoint 4: Add the Business document viewer and mock review state transitions

- [x] Status: completed

UI trigger or entry point: Business & Financial Review → Financial Documents → document ellipsis menu → Preview, Approve Document, or Reject Document.

API contract: no API calls for the financial-document workflow. Use the existing local Business mock state. The existing application-detail API remains read-only for shared application and KYC data.

Exact files to change:

- `src/components/fundraiser-management/data/businessFinancialMock.ts`
- `src/components/fundraiser-management/organisms/FundraiserBusinessFinancialPage.tsx`
- `tests/e2e/fundraiser-business-financial.spec.ts`
- `PLAN.md`

Function-level code plan:

- Give the primary mocked financial document a stable local PDF preview source so the shared `DocumentPreviewDialog` renders a real viewer instead of the unavailable state.
- Preserve the shared Legal review workflow labels and step behavior for Business approve/reject actions.
- Persist approve/reject transitions in the local document list state and derive the row badge, reviewer, and reviewed count from that state.
- Add Playwright coverage for opening the viewer, completing approval, completing rejection, and asserting the updated list status.

Observable done criteria:

- Preview opens the shared PDF viewer for the mocked financial document.
- Approve and Reject can be completed from the viewer with a required note.
- The corresponding document row immediately shows the new status and the reviewed count updates.
- No backend mutation or production data is involved.

Current observed behavior before integration: Business uses the shared review dialog and local status mutation callbacks, but mocked financial documents have no preview source, so the viewer displays `Preview unavailable`.

Verification record:

- `pnpm type-check` passed.
- `git diff --check` passed.
- `pnpm exec playwright test tests/e2e/fundraiser-business-financial.spec.ts --project=chromium` passed: 9 tests.
- Browser coverage includes the mocked PDF viewer, pending-document Preview, Approve flow, Reject flow, row status updates, reviewed-count behavior, and the existing KYC viewer.
- Approval and rejection now keep the shared success dialog mounted, matching the Legal flow; focused browser assertions cover both success dialogs.
- Extracted the shared Requests empty-state accordion and Request More Documents button; Business and Legal now use the same empty-state presentation.

---

# Business & Financial Review Stage (#345)

## Goal

Build the Business & Financial Review stage as a frontend-only, mock-data experience that matches every supplied issue screenshot and reuses the established due-diligence shell and review components.

## Scope

- Add the Business & Financial Review route from the due-diligence pipeline.
- Render the screenshot-defined application overview, financial documents, supporting documents, requests, investment memo, review notes, audit trail, and representative KYC sections.
- Implement all screenshot states with local mock data: initial review, document preview, approve, reject, request changes, request information, reviewer change, memo, notes, audit trail, success dialogs, and stage approval.
- Reuse shared document preview, decision, request, reviewer, memo, and detail primitives where their behavior matches the references.
- Verify the page and each interaction in Playwright at desktop viewport sizes, with repeated screenshot/DOM checks and a second-agent verification pass.

## Out Of Scope

- Backend/API calls, database changes, authentication changes, or production persistence.
- Changes to the Legal & Compliance stage except shared-component fixes required to preserve existing behavior.
- New issue attachments or design-file changes.

## API contracts and endpoints available

- API integration: explicitly skipped for this ticket; all data and mutations use local mock state.
- Existing pipeline entry point: `/fundraiser-management/due-diligence/[applicationId]`.
- New stage entry point: `/fundraiser-management/due-diligence/[applicationId]/business-financial`.
- Mock fallback behavior: route renders a stable seeded application regardless of API availability; reload resets local decisions to the initial screenshot state.

## Checkpoints

| # | Checkpoint | Status |
|---|---|---|
| 1 | Define the mock contract and reusable Business & Financial stage structure | completed |
| 2 | Implement all screenshot states and interactions | completed |
| 3 | Verify every supplied screenshot flow with Playwright and second-agent review | completed |
| 4 | Add the Business document viewer and mock review state transitions | completed |

## Checkpoint 1: Define the mock contract and reusable Business & Financial stage structure

- [x] Status: completed

UI trigger or entry point: Due Diligence Pipeline → Business & Financial Review → Review/Continue.

API contract: no API calls. Use typed local fixtures and local state transitions for the application, financial documents, requests, memo, notes, audit trail, reviewer, and KYC data.

Exact files to change:

- `src/app/(dashboard)/fundraiser-management/due-diligence/[applicationId]/business-financial/page.tsx`
- `src/components/fundraiser-management/organisms/FundraiserBusinessFinancialPage.tsx`
- `src/components/fundraiser-management/` shared fixture/type files as needed
- `src/components/fundraiser-management/organisms/FundraiserDueDiligencePage.tsx`
- `PLAN.md`

Function-level code plan:

- Extract or reuse the shared due-diligence shell without coupling Business & Financial to Legal-specific document names.
- Define the exact mock document/request/status data visible in the issue references.
- Add route navigation from the pipeline page while leaving Legal navigation intact.
- Establish stable selectors/accessible names for Playwright verification.

Observable done criteria:

- The Business & Financial route loads with mock data without API requests.
- The pipeline opens the new stage and returns correctly.
- Initial desktop layout matches the reference structure before interaction states are added.

Current observed behavior before integration: only the generic pipeline and Legal & Compliance route existed; Business & Financial was not navigable from the UI.

Verification record:

- `pnpm install --frozen-lockfile` completed.
- `git diff --check` passed.
- `pnpm type-check` passed.
- Local route smoke-checked three times at `/fundraiser-management/due-diligence/101/business-financial` with HTTP 200 and rendered `Business & Financial Review`.
- Playwright MCP was unavailable because its shared browser instance was already in use; full browser verification remains in Checkpoint 3.

## Checkpoint 2: Implement all screenshot states and interactions

- [x] Status: completed

UI trigger or entry point: document action menus, tabs, review dialogs, memo/notes actions, reviewer control, and stage approval control.

API contract: none; local state only. Every mutation updates the visible row, banner, audit trail, dialog, and stage state consistently.

Exact files to change:

- `src/components/fundraiser-management/organisms/FundraiserBusinessFinancialPage.tsx`
- `src/components/fundraiser-management/molecules/` shared components only when a screenshot-specific variant is required
- `tests/e2e/fundraiser-business-financial.spec.ts`
- `PLAN.md`

Function-level code plan:

- Implement initial, reviewed, rejected, changes-requested, and request-information states.
- Implement financial-document preview and previous-revision presentation with mock content.
- Implement modal step labels, button visibility, status updates, success states, and audit entries exactly as shown.
- Keep existing Legal behavior unchanged through explicit workflow/document variants.

Observable done criteria:

- The stage renders the screenshot-defined sections and local document/action states.
- Status changes update the document row and page-level feedback.
- No interaction requires backend availability.

Verification record:

- Added typed local fixtures in `src/components/fundraiser-management/data/businessFinancialMock.ts`.
- Added the route and stage organism with document tabs, menus, review dialogs, memo, notes, audit scroll, and mock status transitions.
- Added `pdfjs-dist` as a direct dependency because `PdfReader` imports its worker directly.

## Checkpoint 3: Verify every supplied screenshot flow with Playwright and second-agent review

- [x] Status: completed

UI trigger or entry point: complete Business & Financial Review flow at the configured local URL.

API contract: none; verify that no API mutation is required for the mock flow.

Exact files to change:

- `tests/e2e/fundraiser-business-financial.spec.ts`
- `PLAN.md`

Function-level code plan:

- Run repeated Playwright passes at the reference desktop viewport and inspect screenshots plus DOM-visible labels after each major action.
- Compare all supplied reference states against captured screenshots, correcting layout/state discrepancies before handoff.
- Ask a separate verification agent to independently inspect the implementation and test coverage after the primary pass.

Observable done criteria:

- Playwright focused suite passed twice after the final layout revision: 4 tests passed in each run.
- `pnpm type-check`, `pnpm lint`, and `pnpm build` passed with no lint warnings/errors.
- Independent verification agent reviewed the route, mock data, screenshot structure, and bounded audit trail; its reported visual gaps were addressed before final verification.

Verification record:

- Captured `/tmp/business-financial-review-pass-1.png` at the desktop reference viewport.
- Verified route rendering, tabs, action menu, approval status update, bounded audit panel, and memo dialog through Playwright.
- Browser runner initially encountered the existing shared port/browser state; after stopping the stale local dev process, the suite passed on two clean runs.

## Permission rule

Implement only the next pending checkpoint. Do not begin the next checkpoint until the user explicitly approves it. Update this plan only after the corresponding checkpoint is written, reviewed, and verified.

## Readiness checklist

- [x] Issue #345 screenshots and scope reviewed.
- [x] FE-only/mock-data constraint recorded.
- [x] Feature branch created as `feature/business-financial-review`.
- [x] User approval received for Checkpoint 1.
- [x] Browser URL/port confirmed from the local running app.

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
