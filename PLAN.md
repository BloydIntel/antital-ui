# Fundraiser Management Mock Interaction Plan

## Goal

Implement the Fundraiser Management screens from [UI issue #319](https://github.com/BloydIntel/antital-ui/issues/319) as interactive UI pages using deterministic mock data. Match the supplied screenshots for the Fundraisers toggle, status tabs, table states, search, filter, actions, and pagination while keeping the implementation ready to replace with API data later.

## Scope

- Convert the disabled `Fundraisers` toggle into an interactive view selector.
- Reproduce the screenshot states for All Applications, Pending Review, In-Review, Information Requested, Approved, and Rejected.
- Use a typed local mock dataset with enough rows to demonstrate filtering, search, pagination, review-stage assignment, and status badges.
- Make the mock controls interactive: view toggle, status tabs, search, filter menu, overflow menu, row Review action, and pagination.
- Keep the existing visual language, layout, responsive overflow behavior, and navigation into the application detail route.
- Use BRD requirements as the product context: Fundraiser Management is the admin initial-screening entry point; pre-approval is not final campaign approval; status and review history are screening concepts.
- Preserve the current API service and backend contract as a later integration seam; this plan does not add or change backend endpoints.

## Out Of Scope

- No backend/API changes, database changes, or new authentication behavior.
- No real fundraiser creation, campaign publishing, assignment mutation, or review decision persistence.
- No application-detail redesign beyond ensuring the mock row action opens the existing detail route or a clearly identified mock detail state.
- No additional onboarding or investor-facing screens.
- No business-plan summary, prospectus, terms-of-offering, or other BRD features outside the Fundraiser Management list.

## API contracts and endpoints available

The implementation is mock-first for this ticket.

- Existing production seam: `GET /api/admin/fundraiser-applications?status=&search=&page=&pageSize=`; authenticated admin; returns paginated intake applications and common `401`, `403`, and `500` failures.
- Existing detail seam: `GET /api/admin/fundraiser-applications/{id}`; authenticated admin; returns application detail or `404`.
- No new request payloads or response contracts are planned.
- Mock behavior must use the same normalized concepts as the existing service: company name, registration number/reference, business sector, funding target, investment type, submission date, screening status, review stage, assignee, and application id.
- When API integration is resumed, the mock adapter should be replaceable without changing table controls or presentation components.

## Checkpoints

| # | Checkpoint | Status |
|---|---|---|
| 1 | Establish typed mock model and interactive view/status state | completed |
| 2 | Match screenshot table variants, search/filter, and pagination behavior | completed |
| 3 | Verify browser interactions and visual states against all supplied screenshots | completed |

### Checkpoint 1: Mock model and interactive navigation state

- [x] Status: completed
- UI trigger or entry point: `/fundraiser-management`, beginning with the `Intake Review / Fundraisers` segmented toggle.
- API contract: mock-only; no network request. The existing admin list/detail endpoints remain documented seams but are not changed.
- Exact files to change:
  - `src/components/fundraiser-management/organisms/FundraiserManagementPage.tsx`
  - `src/components/fundraiser-management/types.ts`
  - `src/data/fundraiserManagementMock.ts` (new or revised local mock source)
  - `src/services/adminFundraiserApplicationsService.ts` only if a shared display type needs a non-breaking mock adapter boundary.
- Function-level code plan:
  - Add a `FundraiserManagementView` type for `intakeReview` and `fundraisers` and keep the selected view in local state.
  - Define the six screenshot status labels exactly: All Applications, Pending Review, In-Review, Information Requested, Approved, and Rejected.
  - Define mock rows with stable ids, initials, company names, registration references, investment types, funding targets, dates, review stages, assignees, and statuses matching the supplied variants.
  - Add a small adapter/helper that maps mock rows into the table’s display shape so presentation code does not depend on fixture details.
  - Make the Fundraisers toggle selectable; its mock content should be explicit and deterministic rather than silently disabled.
- Observable done criteria:
  - Both top-level toggle buttons have correct selected/available states.
  - Selecting each status tab changes the visible mock state and selected underline without a network call.
  - The table renders the screenshot’s column order and row metadata for the selected state.
- Current observed behavior before integration: `Intake Review` was hard-selected, `Fundraisers` was disabled, and the page queried the live admin API; current intake status labels were `Pending Screening` and `Pre-approved`, while the Fundraisers screenshots use a separate status vocabulary.
- Verification evidence: The corrected page keeps Intake Review selected by default and renders the live API-backed `Pending Screening`, `Information Requested`, `Pre-Approved`, and `Rejected` tabs with the original Business Sector table columns. The Fundraisers toggle separately renders the 12-row mock dataset with its own status tabs and does not issue a new admin list request.

### Checkpoint 2: Interactive table controls and screenshot states

- [x] Status: completed
- UI trigger or entry point: Search field, Filter button/menu, overflow menu, Review/View Application row action, and pagination footer on `/fundraiser-management`.
- API contract: mock-only local state; no request payload or response change. Common real-API statuses remain documented above for the later adapter swap.
- Exact files to change:
  - `src/components/fundraiser-management/organisms/FundraiserManagementPage.tsx`
  - `src/data/fundraiserManagementMock.ts`
  - `src/components/fundraiser-management/types.ts` if the mock needs explicit stage/assignee fields.
- Function-level code plan:
  - Filter rows by the selected top-level view and status tab.
  - Apply case-insensitive company-name/reference search and reset to page one when search, view, or status changes.
  - Make Filter expose useful mock filters without inventing backend semantics; include a clear/reset path.
  - Keep the overflow menu interactive with a deterministic mock export-unavailable state and reset filters action.
  - Slice mock rows into pages, update the `Showing X-Y of Z records` footer, and enable/disable Previous/Next correctly.
  - Route each row action to the existing detail URL using its stable mock id, or show an explicit mock-detail placeholder if the detail route cannot consume the fixture.
  - Preserve the BRD distinction between screening status and final campaign approval in labels and copy.
- Observable done criteria:
  - All seven supplied screenshot states can be reached through controls without reload.
  - Search, status filtering, view toggling, reset, and pagination produce visibly correct rows and counts.
  - No hardcoded Techhub data leaks into other mock rows or detail links.
  - Empty results, loading-free mock rendering, and unavailable actions have clear user-facing states.
- Current observed behavior before integration: search/filter/menu controls existed on the live Intake Review page, while the screenshot’s Fundraisers view was disabled and had no independent mock interactions.
- Verification evidence: The Fundraisers mock supports search, assignment filtering, status tabs, pagination, and a Review dialog; the Intake Review screen retains its API-backed search, status filtering, pagination, and `View Application` navigation.

### Checkpoint 3: Browser verification and visual comparison

- [x] Status: completed
- UI trigger or entry point: Fundraiser Management navigation and every interactive control from checkpoints 1–2.
- API contract: none; verify that the mock flow does not issue admin list requests while mock mode is active, and that detail navigation remains deliberate.
- Exact files to change:
  - Only UI files or verification notes required by findings; no additional product files planned.
- Function-level code plan:
  - Run the UI locally and inspect the page at the screenshot desktop viewport.
  - Verify top toggle, each status tab, search, filter/reset, overflow/reset, row action, previous/next, and empty-result state.
  - Compare layout hierarchy and content against all seven supplied issue screenshots: header/sidebar, segmented toggle, six tabs, columns, badge colors, stage/assignee lines, action buttons, and footer pagination.
  - Capture console/network evidence and distinguish intentionally mock behavior from unrelated local auth/API errors.
- Observable done criteria:
  - The screenshots’ interactive states are reachable and visually consistent.
  - Controls are keyboard-accessible and have stable labels/selected states.
  - No new console errors or broken navigation are introduced.
  - `npm run type-check`, `npm run lint`, `npm run build`, and `git diff --check` pass.
- Current observed behavior before integration: the live Intake Review page required a valid admin session, while the Fundraisers screenshot fixture states were not available as a deterministic UI mode.
- Verification evidence: Playwright verified the default Intake Review state, its API-backed status tabs and table columns, then switched to Fundraisers and verified the mock status tabs and rows. `npm run type-check`, `npm run lint`, `npm run build`, and `git diff --check` passed. The browser’s 401 entry was a stale request from the earlier session; after switching to mock mode, no new `/api/admin/fundraiser-applications` request was made.

## Permission rule

Implement only the next pending checkpoint. After checkpoint 1 is written and verified, stop for explicit approval before starting checkpoint 2. Do not commit or push until the user requests it or the implementation scope explicitly includes handoff.

## Readiness checklist

- [x] Issue #319 screenshots downloaded and inspected.
- [x] BRD reviewed for Fundraiser Management and initial-screening context.
- [x] Current UI implementation inspected; current API-driven behavior and visual/state gaps recorded.
- [x] Decision recorded: this work is mock-first and UI-only; backend/API work is deferred.
- [x] User approval to implement checkpoint 1.
- [x] Decision: use one deterministic fixture set with an explicit view field; Fundraisers exposes the screenshot rows and Intake Review exposes two intake rows.
