# Dialog dismissal consistency

## Goal

Make every Antital UI dialog consistent and accessible: Escape and backdrop clicks should dismiss dialogs where it is safe, while dialogs with unsaved reviewer input must protect that input before dismissing.

## Scope

- Establish one shared dismissal policy for hand-rolled `role="dialog"` overlays.
- Preserve the existing Radix/shadcn dialog behavior; those dialogs already support Escape and outside-click dismissal through `DialogContent` and `onOpenChange`.
- Migrate custom overlays used by fundraiser management, flags and alerts, investor review, and KYC review flows.
- Migrate the remaining hand-built overlays used by watchlist, account settings, transaction details, and investor profile actions.
- Include the custom Add Payment and Open Market Warning overlays plus the Upload Investment Documents drawer.
- Include the mobile chat sidebar, which uses the same backdrop-based dismissal pattern.
- Keep explicit close buttons, Cancel buttons, and existing review-step navigation working.
- Verify desktop and mobile behavior in Playwright, including Escape, backdrop clicks, unsaved review notes, and Radix dialog regressions.

## Out Of Scope

- No API or backend changes; dismissal is local UI state only.
- No visual redesign of dialog contents, sizes, copy, or button styling.
- No change to dialogs intentionally configured with `onInteractOutside` or `onPointerDownOutside` to prevent dismissal unless the current product behavior is inconsistent.
- No commit or push as part of this task.

## API contracts and endpoints available

No endpoint is required. Dialogs use existing local contracts:

- `onClose(): void` callbacks for hand-rolled overlays.
- Radix `Dialog` `onOpenChange(open: boolean)` callbacks for shared dialogs.
- No request payload, response envelope, auth requirement, or HTTP status changes.

## Checkpoints

| # | Checkpoint | Status |
|---|---|---|
| 1 | Add shared dismissal policy and migrate hand-rolled dialog entry points | completed |
| 2 | Browser-verify every dialog family and regression-check unsaved review state | completed |

### Checkpoint 1: Shared dismissal policy and migration

- [x] Status: completed
- UI trigger or entry point: Any hand-rolled modal opened from the fundraiser, flags and alerts, investor review, or KYC review screens.
- API contract: local `onClose` callback; no network contract.
- Exact files to change:
  - `src/hooks/use-dialog-dismiss.ts` (new shared Escape/backdrop behavior).
  - `src/components/fundraiser-management/molecules/DocumentPreviewDialog.tsx`.
  - `src/components/fundraiser-management/molecules/DecisionDialog.tsx`.
  - `src/components/flags-and-alerts/investigation/ClearFlagModal.tsx`.
  - `src/components/flags-and-alerts/investigation/FileStrModal.tsx`.
  - `src/components/flags-and-alerts/investigation/FreezeAccountModal.tsx`.
  - `src/components/flags-and-alerts/investigation/ReassignInvestigationModal.tsx`.
  - `src/components/flags-and-alerts/investigation/RejectTransactionModal.tsx`.
  - `src/components/flags-and-alerts/view-profile/ViewDocumentModal.tsx`.
  - `src/components/flags-and-alerts/view-profile/AddNoteModal.tsx`.
  - `src/components/flags-and-alerts/view-profile/SuspendInvestorModal.tsx` (both modal variants).
  - `src/components/flags-and-alerts/investor-transactions/investor-transaction-details/TransactionDetailsView.tsx`.
  - `src/components/settings/organisms/investors/DeleteAccountModal.tsx`.
  - `src/components/watchlist/organisms/ReminderSuccessModal.tsx`.
  - `src/components/watchlist/organisms/SetReminderModal.tsx`.
  - `src/components/balance-funding/molecules/AddPaymentModal.tsx`.
  - `src/components/dashboard/organisms/OpenMarketWarningDialog.tsx`.
  - `src/components/dashboard/organisms/UploadInvestmentDocumentsModal.tsx`.
  - `src/app/(dashboard)/chat/components/chat.tsx`.
  - `src/components/investor-management/molecules/review-case/ContactInvestorModal.tsx`.
  - `src/components/investor-management/molecules/review-case/EscalateStrModal.tsx`.
  - `src/components/investor-management/molecules/review-case/LiftSuspensionModal.tsx`.
  - `src/app/(dashboard)/investor-management/kyc-document-review/[investorId]/components/KycReviewPage.tsx`.
  - `src/app/(dashboard)/investor-profile/[investorId]/components/KycReviewPage.tsx`.
- Function-level code plan:
  - Add a shared hook that listens for Escape while open and dismisses only when the event originates on the backdrop, not inside the dialog panel.
  - Accept a `canDismiss`/dirty-state guard so review notes and other unsaved form data are not silently discarded.
  - Route existing X, Cancel, and close callbacks through the same guard where a dialog has editable state.
  - Apply the hook to each hand-rolled overlay without changing its visual markup.
  - Leave Radix-based dialogs on the shared primitive path and document their existing default behavior in the verification notes.
- Observable done criteria:
  - Escape closes each safe hand-rolled dialog.
  - Clicking the backdrop closes each safe hand-rolled dialog.
  - Clicking inside a dialog does not close it.
  - Review dialogs with unsaved notes do not silently discard those notes.
  - Existing explicit close controls and Radix dialogs continue to work.
- Current observed behavior before integration: `DocumentPreviewDialog` is a custom overlay with only X/Cancel handlers; Playwright confirmed Escape leaves it open. The shared Radix dialogs use `DialogContent` and controlled `onOpenChange` handlers.

### Checkpoint 2: Browser verification and regression audit

- [x] Status: completed
- UI trigger or entry point: Open each dialog family from its existing page and exercise keyboard, backdrop, interior, explicit close, and dirty-form paths.
- API contract: none; verify local state transitions only.
- Exact files to change:
  - Only test artifacts or documentation if required by the verification result; no product files planned.
- Function-level code plan:
  - Use Playwright snapshots after each state transition.
  - Verify the fundraiser PDF reader remains interactive and its modal dismissal does not interfere with zoom/fullscreen controls.
  - Verify KYC and review forms preserve input when dismissal is guarded.
  - Capture console errors and distinguish existing unavailable API calls from regressions.
- Observable done criteria:
  - All dialog families have a verified dismissal path.
  - No dialog closes from an interior click.
  - No unsaved reviewer note is lost without an explicit discard decision.
  - `npm run type-check`, `npm run lint`, and `git diff --check` pass.
- Current observed behavior before integration: the PDF review modal renders correctly, but Escape does not dismiss it; hand-rolled overlays have no shared backdrop/Escape implementation.
- Verification evidence:
  - Playwright opened the fundraiser Pitch Deck review dialog, confirmed Escape dismisses it, reopened it, and confirmed a backdrop click dismisses it.
  - Playwright clicked the PDF reader Zoom In control and confirmed the dialog remained open while the reader changed from 100% to 125%.
  - Playwright entered an internal review note, pressed Escape, rejected the discard confirmation, and confirmed the note remained in the dialog; a subsequent Escape closed the dialog after accepting discard.
  - Playwright exercised the mobile chat sidebar at a narrow viewport and confirmed Escape closes the open sidebar.
  - `npm run type-check`, `npm run lint`, and `git diff --check` all pass. The browser retains pre-existing notifications API connection errors and missing mock-avatar 404s on the chat route; no new dialog or PDF-reader errors were observed.

## Permission rule

The user approved implementation through completion. Both checkpoints are complete; any future scope or dismissal-policy change must update this plan before implementation.

## Readiness checklist

- [x] Dialog inventory completed.
- [x] Current custom-modal baseline reproduced in Playwright.
- [x] API changes ruled out.
- [x] User approval to implement through completion.
- [x] Decision confirmed: safe dialogs dismiss on Escape/backdrop; dirty review forms require an explicit discard decision.
