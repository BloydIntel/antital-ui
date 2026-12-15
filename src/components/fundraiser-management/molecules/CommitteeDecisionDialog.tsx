"use client";

import { useEffect, useRef, useState } from "react";
import { AtSign, Plus } from "lucide-react";

import { SuccessDialogContent } from "@/components/fundraiser-management/molecules/SuccessDialogContent";
import { OnboardingButton } from "@/components/onboarding/molecules/OnboardingButton";
import { Textarea } from "@/components/ui/textarea";
import { ModalShell } from "@/components/fundraiser-management/molecules/ModalShell";
import {
  WorkflowStepper,
  type WorkflowStepItem,
} from "@/components/fundraiser-management/molecules/WorkflowStepper";
import { ReviewerAttribution } from "@/components/fundraiser-management/molecules/ReviewerAttribution";
import { SelectField } from "@/components/fundraiser-management/molecules/SelectField";

export type CommitteeDialogMode = "decision" | "view-decision";
export type CommitteeVoteDecision = "Approved" | "Rejected";

export interface CommitteeMemberDecisionItem {
  id: string;
  name: string;
  role: string;
  status: "Pending" | "Approved" | "Rejected";
  note?: string;
}

export interface CommitteeDecisionPayload {
  decision: CommitteeVoteDecision;
  note: string;
}

interface CommitteeDecisionDialogProps {
  mode: CommitteeDialogMode | null;
  companyName: string;
  reviewerName?: string;
  initialDecision?: CommitteeVoteDecision;
  initialNote?: string;
  member?: CommitteeMemberDecisionItem | null;
  successActionLabel?: string;
  onClose: () => void;
  onDecisionConfirm?: (
    payload: CommitteeDecisionPayload,
  ) => void | Promise<void>;
}

const DECISION_STEPS: WorkflowStepItem[] = [
  { step: 1, label: "Decision" },
  { step: 2, label: "Comments" },
  { step: 3, label: "Confirm" },
];

const DECISION_OPTIONS = [
  { value: "Approved", label: "Approved" },
  { value: "Rejected", label: "Rejected" },
];

const CONFIRM_DECISION_OPTIONS = [
  { value: "Approved", label: "Approve" },
  { value: "Rejected", label: "Reject" },
];

const VIEW_DECISION_OPTIONS = [
  { value: "Pending", label: "Pending" },
  { value: "Approved", label: "Approved" },
  { value: "Rejected", label: "Rejected" },
];

export function CommitteeDecisionDialog({
  mode,
  companyName,
  reviewerName,
  initialDecision = "Approved",
  initialNote = "",
  member,
  successActionLabel,
  onClose,
  onDecisionConfirm,
}: CommitteeDecisionDialogProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [decision, setDecision] =
    useState<CommitteeVoteDecision>(initialDecision);
  const [note, setNote] = useState(initialNote);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const previousMode = useRef<CommitteeDialogMode | null>(null);

  useEffect(() => {
    if (previousMode.current === mode) return;
    previousMode.current = mode;
    setStep(1);
    setDecision(initialDecision);
    setNote(initialNote);
    setSuccess(false);
    setError(null);
  }, [initialDecision, initialNote, mode]);

  if (!mode) return null;

  if (mode === "view-decision" && member) {
    return (
      <ModalShell
        open
        title="Member Decision"
        subtitle={`${member.name} • ${member.role}`}
        closeLabel={`Close ${member.name}'s decision`}
        maxWidthClassName="max-w-[640px]"
        onClose={onClose}
        footer={
          <OnboardingButton
            variant="plain"
            label="Close"
            onClick={onClose}
            className="my-0 !h-10 border-[#EAEAEA] !px-6 !py-2 !text-sm !font-normal"
          />
        }
      >
        <div className="space-y-4">
          <div className="pointer-events-none opacity-85">
            <SelectField
              label="Decision"
              value={member.status}
              options={VIEW_DECISION_OPTIONS}
              onChange={() => {}}
              labelClassName="text-[16px] font-medium text-[#252525]"
              selectClassName="border-[#EAEAEA] bg-[#FCFCFC]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <span className="text-[16px] font-medium text-[#252525]">
                Internal Notes
              </span>
            </div>
            <div className="mt-2 rounded-lg border border-[#EAEAEA] bg-[#FBFBFB] p-4">
              <p className="whitespace-pre-wrap text-sm leading-6 text-[#525252]">
                {member.note?.trim()
                  ? member.note.trim()
                  : "No decision note has been recorded yet."}
              </p>
            </div>
            <ReviewerAttribution reviewerName={member.name} />
          </div>
        </div>
      </ModalShell>
    );
  }

  const isConfirmStep = step === 3;
  const hasUnsavedChanges = !success && Boolean(note.trim());

  const dismiss = () => {
    if (
      hasUnsavedChanges &&
      !window.confirm("Discard your unsaved decision?")
    ) {
      return;
    }
    onClose();
  };

  const title = isConfirmStep ? "Confirm Review" : "Record Committee Decision";
  const subtitle = isConfirmStep
    ? "Check the summary below before finalizing your decision"
    : undefined;
  const canSubmit = Boolean(note.trim());

  const handleStep2Next = () => {
    if (!note.trim()) {
      setError("Internal notes are required before continuing.");
      return;
    }
    setError(null);
    setStep(3);
  };

  const handleConfirm = async () => {
    if (!canSubmit) return;
    setError(null);

    try {
      await onDecisionConfirm?.({
        decision,
        note: note.trim(),
      });
      setSuccess(true);
    } catch {
      setError(
        "We couldn't submit this action. Please review the application state and try again.",
      );
    }
  };

  if (success) {
    const isApproved = decision === "Approved";
    const successTitle = isApproved
      ? "Approval Submitted Successfully"
      : "Rejection Submitted Successfully";

    const successDescription = isApproved ? (
      <>You&apos;ve successfully submitted your approval for “{companyName}”</>
    ) : (
      <>You&apos;ve successfully submitted your rejection for “{companyName}”</>
    );

    return (
      <div
        className="fixed inset-0 z-[80] flex items-center justify-center bg-black/55 p-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="committee-success-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) onClose();
        }}
      >
        <div className="w-full max-w-[480px] overflow-hidden rounded-2xl bg-white shadow-2xl">
          <SuccessDialogContent
            title={successTitle}
            titleId="committee-success-title"
            description={successDescription}
            closeLabel="Close committee confirmation"
            actionLabel={successActionLabel ?? "Back to Applicant page"}
            onClose={onClose}
          />
        </div>
      </div>
    );
  }

  const confirmLabel =
    decision === "Rejected" ? "Confirm Rejection" : "Confirm Approval";

  const footer = (
    <>
      <OnboardingButton
        variant="plain"
        label={step === 1 ? "Cancel" : "Previous"}
        onClick={
          step === 1
            ? dismiss
            : () => {
                setError(null);
                setStep(step === 3 ? 2 : 1);
              }
        }
        className="my-0 !h-10 w-fit !px-4 !py-2 !text-sm !font-normal"
      />
      {step === 1 ? (
        <OnboardingButton
          variant="solid"
          label="Submit"
          onClick={() => {
            setError(null);
            setStep(2);
          }}
          className="my-0 !h-10 w-fit !px-6 !py-2 !text-sm !font-normal"
        />
      ) : step === 2 ? (
        <OnboardingButton
          variant="solid"
          label="Next"
          onClick={handleStep2Next}
          className="my-0 !h-10 w-fit !px-6 !py-2 !text-sm !font-normal"
        />
      ) : (
        <OnboardingButton
          variant={decision === "Approved" ? "solid" : "danger"}
          label={confirmLabel}
          disabled={!canSubmit}
          onClick={handleConfirm}
          className="my-0 !h-10 w-fit !px-5 !py-2 !text-sm !font-normal"
        />
      )}
    </>
  );

  return (
    <ModalShell
      open
      title={title}
      subtitle={subtitle}
      closeLabel={`Close ${title}`}
      maxWidthClassName="max-w-[640px]"
      onClose={dismiss}
      footer={footer}
    >
      <div className="space-y-6">
        <WorkflowStepper steps={DECISION_STEPS} currentStep={step} />

        {step === 1 && (
          <SelectField
            label="Decision"
            required
            value={decision}
            options={DECISION_OPTIONS}
            onChange={(value) => {
              setError(null);
              setDecision(value === "Rejected" ? "Rejected" : "Approved");
            }}
          />
        )}

        {step === 2 && (
          <div>
            <label
              htmlFor="committee-note"
              className="text-[16px] font-medium text-[#252525]"
            >
              Internal Notes (Visible to committee only)
              <span className="text-[#D4001A]">*</span>
            </label>
            <div className="mt-2 rounded-lg border border-[#E2E8F0] bg-white p-4">
              <Textarea
                id="committee-note"
                value={note}
                onChange={(event) => {
                  setError(null);
                  setNote(event.target.value);
                }}
                placeholder="Visible only to authorized administrators and reviewers"
                className="min-h-[96px] resize-none border-0 bg-transparent p-0 text-sm text-[#252525] shadow-none focus-visible:ring-0"
              />
              <div className="mt-3 flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setNote((prev) => (prev ? `${prev} @` : "@"))}
                  className="inline-flex items-center gap-1 rounded bg-[#FCFCFC] px-2.5 py-1 text-[14px] text-[#858585] hover:bg-[#F4F5F5]"
                >
                  <AtSign className="h-3.5 w-3.5" />
                  Mention someone
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setNote((prev) => (prev ? `${prev}\n- [ ] ` : "- [ ] "))
                  }
                  className="inline-flex items-center gap-1 rounded bg-[#FCFCFC] px-2.5 py-1 text-[14px] text-[#858585] hover:bg-[#F4F5F5]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add a subtask
                </button>
              </div>
            </div>
          </div>
        )}

        {isConfirmStep && (
          <div className="space-y-4">
            <SelectField
              label="Decision"
              required
              value={decision}
              options={CONFIRM_DECISION_OPTIONS}
              onChange={(value) => {
                setError(null);
                setDecision(value === "Rejected" ? "Rejected" : "Approved");
              }}
              labelClassName="text-[16px] font-medium text-[#252525]"
              selectClassName="border-[#EAEAEA]"
            />

            <div>
              <div className="flex items-center justify-between">
                <span className="text-[16px] font-medium text-[#252525]">
                  Internal Notes
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setStep(2);
                  }}
                  className="cursor-pointer text-[16px] font-medium text-[#A7B832] hover:underline"
                >
                  Edit
                </button>
              </div>
              <div className="mt-2 rounded-lg border border-[#EAEAEA] bg-[#FBFBFB] p-4">
                <p className="whitespace-pre-wrap text-sm leading-6 text-[#525252]">
                  {note.trim()}
                </p>
              </div>
              <ReviewerAttribution reviewerName={reviewerName} />
            </div>
          </div>
        )}

        {error && (
          <p role="alert" className="text-xs text-[#D4001A]">
            {error}
          </p>
        )}
      </div>
    </ModalShell>
  );
}
